/* =========================================================
   Facturas de cada compra pagada

   - Número de factura seguido: 101, 102, 103… (no vuelve a empezar).
   - Cada factura lleva el número de pedido (260001…). Los pedidos que no se
     pagan no tienen factura, así que hay más números de pedido que facturas.
   - IVA del 4 % (libros y tebeos), ya incluido en los precios: la factura
     lo enseña separado (base + IVA = total). El envío va al mismo 4 %.
   - Se envía por correo con Resend a quien compró, con copia a la tienda.
     Se hace sola al pagar; se envía al pulsar «Enviar factura» en /ventas.
     Necesita en Cloudflare el secreto RESEND_API_KEY.

   Se guarda en DATA:
   «facturas:ultimo»     → el último número de factura dado (empieza en 100)
   «factura:<cs_…>»      → la factura de esa compra (JSON)
   ========================================================= */

export const TIENDA = {
  nombre: "Merce Felip Copons",
  marca: "Reediciones",
  nif: "34730124D",
  direccion: "Calle Calasanç Duran, 224",
  ciudad: "08203 Sabadell (Barcelona)",
  correo: "coleccionesbarcelona@gmail.com",
  telefono: "+34 634 56 01 37",
  web: "reediciones.com"
};
export const IVA = 4;                 // %
const PRIMERA = 101;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (n) => `${(Math.round(Number(n || 0) * 100) / 100).toFixed(2).replace(".", ",")} €`;
const fechaES = (iso) => new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" }).format(new Date(iso));

function token() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Base e IVA a partir del total (con IVA incluido), en euros. */
export function desglose(total) {
  const t = Math.round(Number(total || 0) * 100);
  const base = Math.round(t / (1 + IVA / 100));
  return { base: base / 100, iva: (t - base) / 100, total: t / 100 };
}

export const urlFactura = (f) => `https://reediciones.com/api/factura?id=${encodeURIComponent(f.sesion)}&t=${f.token}`;

export async function leerFactura(env, sesion) {
  const raw = env.DATA ? await env.DATA.get(`factura:${sesion}`) : null;
  return raw ? JSON.parse(raw) : null;
}

/** Hace la factura de una venta pagada (si ya existe, devuelve la que hay). */
export async function crearFactura(env, venta) {
  const hecha = await leerFactura(env, venta.id);
  if (hecha) return hecha;
  const numero = Math.max(PRIMERA - 1, Number(await env.DATA.get("facturas:ultimo") || 0)) + 1;
  await env.DATA.put("facturas:ultimo", String(numero));
  const f = {
    numero,
    pedido: venta.numero,
    sesion: venta.id,
    token: token(),
    fecha: new Date().toISOString(),
    fechaCompra: new Date(venta.fecha).toISOString(),
    cliente: { nombre: venta.nombre, email: venta.email, telefono: venta.telefono, direccion: venta.direccion },
    lineas: venta.productos.map((p) => ({ codigo: p.codigo, serie: p.serie, nombre: p.nombre, cantidad: p.cantidad, precio: p.precio, importe: Math.round(p.precio * p.cantidad * 100) / 100 })),
    subtotal: venta.subtotal,
    descuento: venta.descuento,
    envio: venta.envio,
    ...desglose(venta.total),
    enviada: null
  };
  await env.DATA.put(`factura:${venta.id}`, JSON.stringify(f));
  return f;
}

/** La factura en HTML (sirve para verla, imprimirla o guardarla en PDF). */
export function htmlFactura(f, { completa = true } = {}) {
  const d = f.cliente.direccion || {};
  const filas = f.lineas.map((l) => `
      <tr><td>${esc(l.nombre)}${l.codigo ? `<br><small>Ref. ${esc(l.codigo)}${l.serie ? ` · ${esc(l.serie)}` : ""}</small>` : ""}</td>
        <td class="n">${l.cantidad}</td><td class="n">${eur(l.precio)}</td><td class="n">${eur(l.importe)}</td></tr>`).join("");
  const cuerpo = `
  <div class="fac">
    <table class="cab"><tr>
      <td><h1>Factura nº ${f.numero}</h1>
        <p>Pedido nº <strong>${esc(f.pedido)}</strong><br>Fecha de la factura: ${fechaES(f.fecha)}<br>Fecha de la compra: ${fechaES(f.fechaCompra)}</p></td>
      <td class="n"><strong style="font-size:20px">${esc(TIENDA.marca)}</strong><br>${esc(TIENDA.web)}</td>
    </tr></table>
    <table class="partes"><tr>
      <td><h2>Vendedora</h2><p><strong>${esc(TIENDA.nombre)}</strong><br>NIF: ${esc(TIENDA.nif)}<br>${esc(TIENDA.direccion)}<br>${esc(TIENDA.ciudad)}<br>${esc(TIENDA.correo)} · ${esc(TIENDA.telefono)}</p></td>
      <td><h2>Cliente</h2><p><strong>${esc(f.cliente.nombre)}</strong><br>${esc(d.calle)}<br>${esc([d.cp, d.ciudad].filter(Boolean).join(" "))}${d.provincia ? ` (${esc(d.provincia)})` : ""}<br>${esc(f.cliente.email)}${f.cliente.telefono ? ` · ${esc(f.cliente.telefono)}` : ""}</p></td>
    </tr></table>
    <table class="lineas">
      <thead><tr><th>Producto</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Importe</th></tr></thead>
      <tbody>${filas}
      ${f.descuento ? `<tr><td colspan="3">Descuento</td><td class="n">−${eur(f.descuento)}</td></tr>` : ""}
      <tr><td colspan="3">Gastos de envío</td><td class="n">${eur(f.envio)}</td></tr></tbody>
    </table>
    <table class="totales">
      <tr><td>Base imponible</td><td class="n">${eur(f.base)}</td></tr>
      <tr><td>IVA ${IVA} %</td><td class="n">${eur(f.iva)}</td></tr>
      <tr class="tot"><td>TOTAL</td><td class="n">${eur(f.total)}</td></tr>
    </table>
    <p class="pie">Los precios incluyen el IVA del ${IVA} %. Pagado a través de Stripe.<br>
      Tienes 14 días desde que lo recibes para devolverlo: ${esc(TIENDA.web)}/envios</p>
  </div>`;
  const css = `
  .fac{font-family:Arial,Helvetica,sans-serif;color:#1d1d1b;max-width:720px;margin:0 auto;font-size:15px;line-height:1.45}
  .fac table{width:100%;border-collapse:collapse}
  .fac td,.fac th{vertical-align:top;padding:6px 4px;text-align:left}
  .fac .n{text-align:right;white-space:nowrap}
  .fac h1{font-size:26px;margin:0 0 6px}
  .fac h2{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:#6b6b66;margin:0 0 4px}
  .fac .cab{border-bottom:4px solid #ffd60a;margin-bottom:14px}
  .fac .partes{margin-bottom:14px}
  .fac .lineas th{border-bottom:2px solid #1d1d1b;font-size:13px}
  .fac .lineas td{border-bottom:1px solid #e3e3de}
  .fac small{color:#6b6b66}
  .fac .totales{width:auto;margin:12px 0 0 auto;min-width:260px}
  .fac .tot td{font-size:20px;font-weight:bold;border-top:2px solid #1d1d1b}
  .fac .pie{color:#6b6b66;font-size:13px;margin-top:18px}`;
  if (!completa) return `<style>${css}</style>${cuerpo}`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Factura ${f.numero} · ${esc(TIENDA.marca)}</title>
<style>body{margin:0;padding:24px 14px;background:#fff}${css}
.imprimir{display:block;margin:0 auto 18px;font:bold 18px Arial;padding:12px 22px;border-radius:999px;border:2px solid #1d1d1b;background:#ffd60a;cursor:pointer}
@media print{.imprimir{display:none}body{padding:0}}</style></head>
<body><button class="imprimir" onclick="print()">🖨️ Imprimir o guardar en PDF</button>${cuerpo}</body></html>`;
}

/** Correo de prueba: una factura de ejemplo (sin número real) solo a la tienda. */
export async function correoPrueba(env) {
  const f = {
    numero: "PRUEBA", pedido: "260000", sesion: "prueba", token: "x", prueba: true,
    fecha: new Date().toISOString(), fechaCompra: new Date().toISOString(),
    cliente: { nombre: "Cliente de prueba", email: TIENDA.correo, telefono: "", direccion: { calle: "Calle de ejemplo, 1", cp: "08203", ciudad: "Sabadell", provincia: "Barcelona" } },
    lineas: [{ codigo: "AL01-01", serie: "Almanaques", nombre: "Tebeo de ejemplo", cantidad: 1, precio: 8, importe: 8 }],
    subtotal: 8, descuento: 0, envio: 7, ...desglose(15)
  };
  return enviarFactura(env, f);
}

/** Manda la factura por correo (Resend) a quien compró, con copia a la tienda. */
export async function enviarFactura(env, f) {
  if (!env.RESEND_API_KEY) return { ok: false, error: "Falta conectar el correo (Resend)." };
  if (!f.cliente.email) return { ok: false, error: "Esta compra no tiene correo." };
  const nombre = (f.cliente.nombre || "").split(" ")[0];
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1d1d1b;font-size:16px;line-height:1.5;max-width:720px;margin:0 auto">
    <p>Hola${nombre ? ` ${esc(nombre)}` : ""}:</p>
    <p>¡Gracias por tu compra! Hemos recibido tu <strong>pedido nº ${esc(f.pedido)}</strong> y el pago está hecho.
      Te lo enviaremos a la dirección que nos diste.</p>
    <p>Aquí tienes tu factura. También puedes <a href="${urlFactura(f)}">verla, imprimirla o guardarla en PDF</a>.</p>
    <p>Si tienes cualquier pregunta, responde a este correo o llámanos al ${esc(TIENDA.telefono)}.</p>
    <p>Un saludo,<br><strong>${esc(TIENDA.marca)}</strong></p>
    <hr style="border:0;border-top:1px solid #e3e3de;margin:24px 0">
    ${htmlFactura(f, { completa: false })}
  </div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
      "idempotency-key": f.prueba ? `prueba-${Date.now()}` : `factura-${f.numero}-${f.reenvios || 0}`
    },
    body: JSON.stringify({
      from: env.CORREO_DESDE || `${TIENDA.marca} <pedidos@reediciones.com>`,
      to: [f.cliente.email],
      ...(f.prueba ? {} : { bcc: [TIENDA.correo] }),
      reply_to: TIENDA.correo,
      subject: `Tu pedido nº ${f.pedido} · Factura ${f.numero} · ${TIENDA.marca}`,
      html
    })
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: out.message || `El correo no ha salido (error ${res.status}).` };
  if (f.prueba) return { ok: true, id: out.id };
  f.enviada = new Date().toISOString();
  f.reenvios = (f.reenvios || 0) + 1;
  delete f.error;
  await env.DATA.put(`factura:${f.sesion}`, JSON.stringify(f));
  return { ok: true };
}
