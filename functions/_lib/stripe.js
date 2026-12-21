/* =========================================================
   Cobro con Stripe Checkout (la página de pago segura de Stripe)

   Necesita en Cloudflare (Settings › Variables and Secrets):
   - STRIPE_SECRET_KEY      → clave secreta de Stripe (sk_test_… o sk_live_…)
   - STRIPE_WEBHOOK_SECRET  → (opcional) para descontar el stock al pagar

   Los precios SIEMPRE se calculan aquí, con el catálogo guardado,
   nunca con lo que envía el navegador.
   ========================================================= */
import { CATALOGO_INICIAL } from "./catalogo-inicial.js";
import { ponerCodigos, serieDe, faltanCodigos, normalizar } from "./codigos.js";
import { crearFactura, enviarFactura, leerFactura, urlFactura } from "./factura.js";

// Un solo envío: estándar, 7 € por pedido, solo a la España peninsular
export const SHIPPING = [
  { id: "estandar", label: "Envío estándar a la península", price: 7 }
];

// Códigos postales de fuera de la península: Baleares (07), Las Palmas (35),
// Santa Cruz de Tenerife (38), Ceuta (51) y Melilla (52)
export const isPeninsular = (cp) => {
  const c = String(cp || "").replace(/\s/g, "");
  if (!/^\d{5}$/.test(c)) return false;
  const prov = Number(c.slice(0, 2));
  return prov >= 1 && prov <= 50 && ![7, 35, 38].includes(prov);
};

const cents = (euros) => Math.round(Number(euros) * 100);

async function loadCatalog(env) {
  const raw = env.DATA ? await env.DATA.get("catalog") : null;
  if (raw) {
    const c = JSON.parse(raw);
    const products = c.products || [];
    if (faltanCodigos(products)) ponerCodigos(products, [], c.ultimos);
    return { products, sections: c.sections || [], saved: true };
  }
  const products = CATALOGO_INICIAL.map((p) => ({ ...p }));
  ponerCodigos(products);
  return { products, sections: [], saved: false };
}

// Convierte un objeto anidado al formato de formulario que pide Stripe: a[b][0][c]=valor
function toForm(obj, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") toForm(v, key, out);
    else out.append(key, String(v));
  }
  return out;
}

async function stripe(env, method, path, body, extraHeaders = {}) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      ...extraHeaders,
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(body ? { "content-type": "application/x-www-form-urlencoded" } : {})
    },
    body: body ? toForm(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Stripe respondió ${res.status}`);
  return data;
}

// ---------- 1. Crear el pago ----------
export async function createCheckout(request, env) {
  if (!env.STRIPE_SECRET_KEY) {
    return { status: 503, error: "El pago con tarjeta todavía no está activado." };
  }
  const { items, cp } = await request.json().catch(() => ({}));
  if (!items || typeof items !== "object") return { status: 400, error: "El carrito está vacío." };
  if (!isPeninsular(cp)) {
    return { status: 400, error: "Lo sentimos: de momento solo enviamos a la España peninsular (no a Baleares, Canarias, Ceuta ni Melilla)." };
  }

  const { products, sections } = await loadCatalog(env);
  const serie = (p) => serieDe(p.codigo, sections.find((s) => s.id === p.section)?.title);
  const lines = [];
  for (const [id, qty] of Object.entries(items).slice(0, 100)) {
    const q = Math.floor(Number(qty));
    if (!q || q < 1) continue;
    const p = products.find((x) => x.id === id);
    if (!p) return { status: 409, error: "Uno de los tebeos del carrito ya no está a la venta. Quítalo y vuelve a intentarlo." };
    if (!(p.price > 0)) return { status: 409, error: `«${p.title}» no tiene precio todavía.` };
    if (q > (p.stock ?? 0)) {
      return { status: 409, error: p.stock > 0
        ? `De «${p.title}» solo quedan ${p.stock}. Cambia la cantidad en el carrito.`
        : `«${p.title}» se ha agotado. Quítalo del carrito para continuar.` };
    }
    lines.push({ p, q });
  }
  if (!lines.length) return { status: 400, error: "El carrito está vacío." };

  const origin = new URL(request.url).origin;
  const https = origin.startsWith("https://");

  const session = await stripe(env, "POST", "checkout/sessions", {
    mode: "payment",
    locale: "es",
    success_url: `${origin}/?pedido={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?pago=cancelado`,
    allow_promotion_codes: true,                         // casilla «Añadir código promocional»
    billing_address_collection: "auto",
    shipping_address_collection: { allowed_countries: ["ES"] },
    phone_number_collection: { enabled: true },
    line_items: lines.map(({ p, q }) => ({
      quantity: q,
      price_data: {
        currency: "eur",
        unit_amount: cents(p.price),
        product_data: {
          name: p.title.slice(0, 250),
          description: `Ref. ${p.codigo} · ${serie(p)}`.slice(0, 250),
          metadata: { id: p.id, codigo: p.codigo || "", serie: serie(p).slice(0, 100) },
          ...(https && p.img ? { images: [new URL(p.img, origin + "/").href] } : {})
        }
      }
    })),
    shipping_options: SHIPPING.map((s) => ({
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: s.label,
        fixed_amount: { amount: cents(s.price), currency: "eur" }
      }
    })),
    // para descontar el stock cuando se paga (id:cantidad, separado por comas)
    metadata: {
      carrito: lines.map(({ p, q }) => `${p.id}:${q}`).join(",").slice(0, 500),
      // códigos de referencia, en el mismo orden que los productos (para el panel de ventas)
      refs: lines.map(({ p }) => p.codigo || "").join(",").slice(0, 500)
    },
    custom_text: {
      shipping_address: { message: "Solo enviamos a la España peninsular (no a Baleares, Canarias, Ceuta ni Melilla)." },
      submit: { message: "Te enviaremos un correo con la confirmación de tu pedido." }
    }
  });
  return { status: 200, url: session.url };
}

// ---------- Número de pedido: AA + 4 cifras (solo las compras pagadas) ----------
// AA = los dos últimos dígitos del año de la compra (hora de España).
// 2026 → 260001, 260002…  · 2027 → 270001, 270002…  (cada año empieza en 0001)
// Se guarda en DATA: «pedidos:ultimo:AA» (el último de ese año) y «numero:<id>».
export function anoDe(creado) {
  const d = creado ? new Date(creado * 1000) : new Date();
  return Number(new Intl.DateTimeFormat("es-ES", { year: "numeric", timeZone: "Europe/Madrid" }).format(d)) % 100;
}
export async function numeroDe(env, id, creado) {
  if (!env.DATA || !id) return null;
  const hecho = await env.DATA.get(`numero:${id}`);
  if (hecho) return Number(hecho);
  const aa = anoDe(creado);
  const n = Number(await env.DATA.get(`pedidos:ultimo:${aa}`) || 0) + 1;
  await env.DATA.put(`pedidos:ultimo:${aa}`, String(n));
  const numero = aa * 10000 + n;
  await env.DATA.put(`numero:${id}`, String(numero));
  return numero;
}

// ---------- 2. Ver un pedido ya pagado (página de «Gracias») ----------
export async function getOrder(id, env) {
  if (!env.STRIPE_SECRET_KEY || !/^cs_[A-Za-z0-9_]{10,200}$/.test(id || "")) return { status: 404, error: "Pedido no encontrado" };
  const s = await stripe(env, "GET", `checkout/sessions/${id}`);
  const ship = s.collected_information?.shipping_details || s.shipping_details;
  const paid = s.payment_status === "paid";
  return {
    status: 200,
    paid,
    numero: paid ? await numeroDe(env, s.id, s.created) : null,
    name: (ship?.name || s.customer_details?.name || "").split(" ")[0],
    email: s.customer_details?.email || "",
    total: (s.amount_total || 0) / 100,
    factura: paid ? await (async () => { const f = await leerFactura(env, s.id); return f ? { numero: f.numero, url: urlFactura(f) } : null; })() : null
  };
}

// ---------- Factura de una compra pagada ----------
// Hace la factura (si no la tiene) y, si enviar es true, la manda por correo.
export async function hacerFactura(env, id, { enviar = false, reenviar = false } = {}) {
  if (!env.STRIPE_SECRET_KEY || !env.DATA) return { status: 503, error: "Falta configurar Stripe." };
  if (!/^cs_[A-Za-z0-9_]{5,200}$/.test(String(id || ""))) return { status: 400, error: "Venta no válida" };
  const s = await stripe(env, "GET", `checkout/sessions/${id}?expand[]=line_items`);
  if (s.payment_status !== "paid") return { status: 409, error: "Esta compra no está pagada: no lleva factura." };
  const codigoDeId = Object.fromEntries((await loadCatalog(env)).products.map((p) => [p.id, p.codigo]));
  const venta = ventaDe(s, false, await numeroDe(env, s.id, s.created), codigoDeId);
  const f = await crearFactura(env, venta);
  let correo = null;
  if (enviar && (!f.enviada || reenviar)) {
    correo = await enviarFactura(env, f);
    if (!correo.ok) {
      f.error = correo.error;
      await env.DATA.put(`factura:${f.sesion}`, JSON.stringify(f));
    }
  }
  return { status: correo && !correo.ok ? 502 : 200, ok: !correo || correo.ok, numero: f.numero, url: urlFactura(f), enviada: f.enviada, error: correo && !correo.ok ? correo.error : undefined };
}

// ---------- 3. Aviso de Stripe cuando se ha pagado (webhook) ----------
async function validSignature(body, header, secret) {
  const parts = Object.fromEntries((header || "").split(",").map((kv) => kv.split("=")).filter((x) => x.length === 2 && x[0] === "t"));
  const t = parts.t;
  const sigs = (header || "").split(",").filter((kv) => kv.startsWith("v1=")).map((kv) => kv.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => {
    if (s.length !== hex.length) return false;
    let d = 0;
    for (let i = 0; i < hex.length; i++) d |= hex.charCodeAt(i) ^ s.charCodeAt(i);
    return d === 0;
  });
}

export async function webhook(request, env) {
  if (!env.STRIPE_WEBHOOK_SECRET) return { status: 503, error: "Webhook sin configurar" };
  const body = await request.text();
  if (!(await validSignature(body, request.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET))) {
    return { status: 400, error: "Firma no válida" };
  }
  const event = JSON.parse(body);
  const okTypes = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
  const s = event.data?.object;
  if (!okTypes.includes(event.type) || s?.payment_status !== "paid" || !env.DATA) return { status: 200, ok: true };

  // cada pedido se procesa una sola vez
  const orderKey = `order:${s.id}`;
  if (await env.DATA.get(orderKey)) return { status: 200, ok: true };
  const numero = await numeroDe(env, s.id, s.created);

  const refs = (s.metadata?.refs || "").split(",");
  const items = (s.metadata?.carrito || "").split(",").filter(Boolean).map((x, i) => {
    const [id, q] = x.split(":");
    return { id, q: Number(q) || 0, codigo: refs[i] || undefined };
  });
  // Stripe no deja limitar la dirección a la península: si alguien pone otra,
  // el pedido queda marcado para revisarlo (y devolver el dinero si hace falta)
  const ship = s.collected_information?.shipping_details || s.shipping_details;
  const cp = ship?.address?.postal_code || "";
  await env.DATA.put(orderKey, JSON.stringify({
    numero,
    fecha: new Date((s.created || Date.now() / 1000) * 1000).toISOString(),
    total: (s.amount_total || 0) / 100,
    email: s.customer_details?.email || "",
    codigoPostal: cp,
    ...(isPeninsular(cp) ? {} : { revisar: "Dirección fuera de la España peninsular" }),
    items
  }));

  // descontar el stock en el catálogo guardado
  const raw = await env.DATA.get("catalog");
  if (raw) {
    const catalog = JSON.parse(raw);
    for (const { id, q } of items) {
      const p = catalog.products.find((x) => x.id === id);
      if (p) p.stock = Math.max(0, (p.stock || 0) - q);
    }
    await env.DATA.put("catalog", JSON.stringify(catalog));
  }

  // la factura se hace ya; se envía al cliente desde /ventas con «Enviar factura»
  try { await hacerFactura(env, s.id, { enviar: false }); } catch (e) { console.log("factura", e?.message); }
  return { status: 200, ok: true };
}

// ---------- 4. Panel de ventas (reediciones.com/ventas) ----------
// Lee de Stripe las últimas compras (también las que no se terminaron de pagar)
// y las devuelve en un formato sencillo para el panel.
function estadoDe(s) {
  const charge = s.payment_intent?.latest_charge;
  if (charge?.refunded || charge?.amount_refunded >= s.amount_total) return "devuelto";
  if (s.payment_status === "paid" || s.payment_status === "no_payment_required") return "pagado";
  if (s.status === "expired") return "sin-pagar";
  return "pendiente";   // abierta (está pagando ahora) o pago en camino
}

export function ventaDe(s, enviado = false, numero = null, codigoDeId = {}, codigosPromo = {}) {
  const refs = (s.metadata?.refs || "").split(",").map((r) => normalizar(r));
  const ids = (s.metadata?.carrito || "").split(",").map((x) => x.split(":")[0]);
  const cd = s.customer_details || {};
  const ship = s.collected_information?.shipping_details || s.shipping_details || {};
  const dir = ship.address || cd.address || {};
  const td = s.total_details || {};
  const cp = dir.postal_code || "";
  return {
    id: s.id,
    numero,
    fecha: s.created * 1000,
    fechaPago: s.payment_intent?.latest_charge?.created ? s.payment_intent.latest_charge.created * 1000 : null,
    estado: estadoDe(s),
    nombre: ship.name || cd.name || "",
    email: cd.email || s.customer_email || "",
    telefono: cd.phone || "",
    direccion: {
      calle: [dir.line1, dir.line2].filter(Boolean).join(", "),
      cp, ciudad: dir.city || "", provincia: dir.state || "", pais: dir.country || ""
    },
    fueraDePeninsula: Boolean(cp) && !isPeninsular(cp),
    productos: (s.line_items?.data || []).map((li, i) => {
      const codigo = refs[i] || codigoDeId[ids[i]] || "";
      return {
        nombre: li.description, cantidad: li.quantity, total: li.amount_total / 100,
        precio: li.quantity ? (li.amount_subtotal ?? li.amount_total) / 100 / li.quantity : 0,
        codigo, serie: serieDe(codigo)
      };
    }),
    subtotal: (s.amount_subtotal || 0) / 100,
    descuento: (td.amount_discount || 0) / 100,
    envio: (td.amount_shipping || 0) / 100,
    total: (s.amount_total || 0) / 100,
    // código de descuento que escribió el cliente (QQ30…), si puso alguno
    cupon: (s.discounts || []).map((d) => codigosPromo[typeof d.promotion_code === "string" ? d.promotion_code : d.promotion_code?.id] || d.promotion_code?.code || "").filter(Boolean).join(", "),
    devuelto: (s.payment_intent?.latest_charge?.amount_refunded || 0) / 100,
    pagoId: typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id || "",
    enviado
  };
}

export async function listSales(env, maxSessions = 300) {
  if (!env.STRIPE_SECRET_KEY) return { status: 503, error: "El pago con tarjeta todavía no está activado." };
  const sessions = [];
  let after = "";
  while (sessions.length < maxSessions) {
    const q = `checkout/sessions?limit=100&expand[]=data.line_items&expand[]=data.payment_intent.latest_charge${after ? `&starting_after=${after}` : ""}`;
    const page = await stripe(env, "GET", q);
    sessions.push(...page.data);
    if (!page.has_more || !page.data.length) break;
    after = page.data[page.data.length - 1].id;
  }
  const marks = await Promise.all(sessions.map((s) => env.DATA ? env.DATA.get(`enviado:${s.id}`) : null));
  // número de pedido: las pagadas, de la más antigua a la más nueva
  const numeros = new Map();
  const pagadas = sessions.filter((s) => s.payment_status === "paid").sort((a, b) => a.created - b.created);
  for (const s of pagadas) numeros.set(s.id, await numeroDe(env, s.id, s.created));
  // para las compras antiguas, que no guardaban el código
  const codigoDeId = Object.fromEntries((await loadCatalog(env)).products.map((p) => [p.id, p.codigo]));
  // las compras que no se pagaron y se han eliminado desde el panel no se enseñan
  const ocultas = await Promise.all(sessions.map((s) => env.DATA ? env.DATA.get(`oculto:${s.id}`) : null));
  const facturas = await Promise.all(sessions.map((s) => s.payment_status === "paid" ? leerFactura(env, s.id) : null));
  // nombres de los códigos de descuento (QQ30, FOR40…), solo si alguna compra lleva uno
  const codigosPromo = {};
  if (sessions.some((s) => (s.discounts || []).length)) {
    try {
      const pc = await stripe(env, "GET", "promotion_codes?limit=100");
      for (const c of pc.data || []) codigosPromo[c.id] = c.code;
    } catch {}
  }
  return { status: 200, ventas: sessions.map((s, i) => {
    if (ocultas[i]) return null;
    const v = ventaDe(s, marks[i] || false, numeros.get(s.id) ?? null, codigoDeId, codigosPromo);
    const f = facturas[i];
    if (f) v.factura = { numero: f.numero, url: urlFactura(f), enviada: f.enviada, error: f.error || "" };
    return v;
  }).filter(Boolean) };
}

// ---------- 5. Devolver dinero (desde el panel de ventas) ----------
// El dinero vuelve a la misma tarjeta con la que se pagó.
// importe: en euros; si no se dice, se devuelve todo lo que queda.
export async function devolver(env, id, importe) {
  if (!env.STRIPE_SECRET_KEY) return { status: 503, error: "El pago con tarjeta todavía no está activado." };
  if (!/^cs_[A-Za-z0-9_]{5,200}$/.test(String(id || ""))) return { status: 400, error: "Venta no válida" };
  const s = await stripe(env, "GET", `checkout/sessions/${id}?expand[]=payment_intent.latest_charge`);
  const charge = s.payment_intent?.latest_charge;
  if (s.payment_status !== "paid" || !charge) return { status: 409, error: "Esta compra no está pagada: no hay dinero que devolver." };
  const queda = charge.amount - (charge.amount_refunded || 0);
  if (queda <= 0) return { status: 409, error: "El dinero de esta compra ya está devuelto entero." };
  const cent = importe === undefined || importe === null || importe === "" ? queda : Math.round(Number(importe) * 100);
  if (!(cent >= 1)) return { status: 400, error: "Escribe cuánto dinero quieres devolver." };
  if (cent > queda) return { status: 400, error: `Como mucho puedes devolver ${(queda / 100).toFixed(2).replace(".", ",")} €.` };
  const numero = env.DATA ? await env.DATA.get(`numero:${id}`) : null;
  // la misma petición repetida (doble clic) no devuelve el dinero dos veces
  const refund = await stripe(env, "POST", "refunds", {
    payment_intent: s.payment_intent.id,
    amount: cent,
    reason: "requested_by_customer",
    metadata: { pedido: numero || "", sesion: id }
  }, { "idempotency-key": `devolver-${id}-${charge.amount_refunded || 0}-${cent}` });
  if (refund.status === "failed" || refund.status === "canceled") {
    return { status: 502, error: "Stripe no ha podido devolver el dinero. Prueba desde Stripe." };
  }
  return { status: 200, ok: true, devuelto: cent / 100, queda: (queda - cent) / 100 };
}

// Comprueba que la clave de Stripe tiene permiso para devolver dinero (sin devolver nada)
export async function puedeDevolver(env) {
  try {
    await stripe(env, "POST", "refunds", { payment_intent: "pi_comprobacion_no_existe" });
    return { status: 200, permiso: true };
  } catch (e) {
    const sinPermiso = /permission|permiso|restricted|rak_|does not have the required/i.test(e.message);
    return { status: 200, permiso: !sinPermiso, detalle: sinPermiso ? "La clave de Stripe no tiene permiso para devolver dinero." : "ok" };
  }
}

// ---------- 6. Lista de códigos de descuento (para el modo edición) ----------
// Se leen de Stripe, así la lista es siempre la de verdad.
export async function listaDescuentos(env) {
  if (!env.STRIPE_SECRET_KEY) return { status: 503, error: "El pago con tarjeta todavía no está activado." };
  const [promos, cupones] = await Promise.all([
    stripe(env, "GET", "promotion_codes?active=true&limit=100"),
    stripe(env, "GET", "coupons?limit=100")
  ]);
  const porId = Object.fromEntries(cupones.data.map((c) => [c.id, c]));
  const descuentos = promos.data.map((p) => {
    const id = typeof p.promotion?.coupon === "string" ? p.promotion.coupon : p.promotion?.coupon?.id || p.coupon?.id;
    const c = porId[id] || p.promotion?.coupon || p.coupon || {};
    return {
      codigo: p.code,
      porcentaje: c.percent_off || null,
      euros: c.amount_off ? c.amount_off / 100 : null,
      usos: p.times_redeemed || 0,
      caduca: p.expires_at ? p.expires_at * 1000 : null,
      valido: c.valid !== false
    };
  }).filter((d) => d.valido).sort((a, b) => (a.porcentaje || 0) - (b.porcentaje || 0) || a.codigo.localeCompare(b.codigo));
  return { status: 200, descuentos };
}

// ---------- 7. Eliminar del panel una compra que no se pagó ----------
// Stripe no deja borrar los intentos de pago: aquí solo se quitan de la lista del panel.
// Solo se puede con los que no se pagaron (nunca con una venta pagada).
export async function eliminarNoPagada(env, id) {
  if (!/^cs_[A-Za-z0-9_]{5,200}$/.test(String(id || ""))) return { status: 400, error: "Venta no válida" };
  const s = await stripe(env, "GET", `checkout/sessions/${id}`);
  if (s.payment_status === "paid" || s.payment_status === "no_payment_required") {
    return { status: 409, error: "Esta compra está pagada: no se puede eliminar." };
  }
  if (s.status === "open") {
    // todavía se podía pagar: se cierra para que ya no se pueda pagar
    await stripe(env, "POST", `checkout/sessions/${id}/expire`, {}).catch(() => {});
  }
  await env.DATA.put(`oculto:${id}`, new Date().toISOString());
  return { status: 200, ok: true };
}
