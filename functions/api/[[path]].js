/* =========================================================
   API del modo edición (Cloudflare Pages Functions)

   Necesita en Cloudflare (Settings › Bindings / Variables):
   - DATA            → espacio KV donde se guarda el catálogo
   - MEDIA           → (opcional) bucket R2 para fotos y vídeos. Si no está,
                       se guardan en DATA (fotos y vídeos de hasta 24 MB).
   - ADMIN_PASSWORD  → la contraseña de edición (como secreto)
   - GITHUB_TOKEN    → (opcional) copia cada cambio en GitHub (ver _lib/github.js)

   Rutas:
   GET  /api/catalog   → catálogo guardado (o { empty: true } si aún no hay)
   PUT  /api/catalog   → guarda el catálogo            (requiere sesión)
   POST /api/login     → { password } → abre sesión
   POST /api/logout    → cierra sesión
   GET  /api/session   → { admin: true|false }
   POST /api/upload    → sube una foto o vídeo          (requiere sesión)
   POST /api/upload-url → { url } → copia una foto de internet (requiere sesión)
   GET  /api/ventas     → las compras hechas en Stripe     (requiere sesión)
   POST /api/enviado    → { id, enviado } marca una venta como enviada (requiere sesión)

   Pago con Stripe (ver functions/_lib/stripe.js):
   POST /api/checkout        → { items: {id: cantidad} } → { url } de la página de pago
   GET  /api/order?id=cs_…   → datos del pedido pagado, para dar las gracias
   POST /api/stripe-webhook  → aviso de Stripe al pagar: descuenta el stock
   ========================================================= */

import { createCheckout, getOrder, webhook, listSales, devolver, puedeDevolver } from "../_lib/stripe.js";
import { ponerCodigos, normalizar, faltanCodigos, codigoRepetido } from "../_lib/codigos.js";
import { backupCatalog, backupMedia } from "../_lib/github.js";

const COOKIE = "reed_admin";
const SESSION_HOURS = 12;
const MAX_IMAGE = 15 * 1024 * 1024;   // 15 MB
const MAX_VIDEO = 95 * 1024 * 1024;   // 95 MB (límite de Cloudflare: 100 MB)
const MAX_KV = 24 * 1024 * 1024;      // sin R2, los archivos van a KV (límite 25 MB)
const TYPES = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"
};

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });

// ---------- Sesión firmada (cookie con caducidad + firma HMAC) ----------
async function hmac(secret, text) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]));
}

function sameText(a, b) {        // comparación en tiempo constante
  if (typeof a !== "string" || typeof b !== "string") return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

const normalize = (s) => String(s || "").trim().replace(/\s+/g, " ").toLowerCase()
  .normalize("NFD").replace(/[̀-ͯ]/g, "");

async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const cookie = request.headers.get("cookie") || "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split(".");
  if (!exp || !sig || Date.now() > Number(exp)) return false;
  return sameText(sig, await hmac(env.ADMIN_PASSWORD, exp));
}

// ---------- Validación del catálogo ----------
const str = (v, max) => String(v ?? "").slice(0, max);
const GROUP_IDS = ["reediciones", "originales", "extra"];
function cleanCatalog(body) {
  if (!body || !Array.isArray(body.sections) || !Array.isArray(body.products)) throw new Error("Formato no válido");
  const sections = body.sections.slice(0, 50).map((s) => ({
    id: str(s.id, 60), title: str(s.title, 80), menu: str(s.menu, 30) || undefined, desc: str(s.desc, 300),
    group: GROUP_IDS.includes(s.group) ? s.group : "reediciones",
    shape: s.shape === "horizontal" ? "horizontal" : "vertical"
  })).filter((s) => s.id && s.title);
  // títulos de los grandes bloques (Reediciones, Cómics infantiles, Láminas y más)
  const groups = Array.isArray(body.groups) ? body.groups.filter((g) => GROUP_IDS.includes(g?.id)).map((g) => ({
    id: g.id, title: str(g.title, 80), desc: str(g.desc, 300), eyebrow: str(g.eyebrow, 40)
  })) : undefined;
  // textos sueltos de la página (portada, contacto…): solo texto, sin HTML
  const texts = {};
  if (body.texts && typeof body.texts === "object") {
    for (const [k, v] of Object.entries(body.texts).slice(0, 40)) {
      if (/^[a-zA-Z0-9_]{1,40}$/.test(k)) texts[k] = str(v, 2000);
    }
  }
  const ids = new Set(sections.map((s) => s.id));
  const products = body.products.slice(0, 2000).map((p) => ({
    id: str(p.id, 80), codigo: normalizar(p.codigo) || undefined,
    section: str(p.section, 60), title: str(p.title, 140),
    series: str(p.series, 80) || undefined, year: Number(p.year) || undefined,
    price: Math.max(0, Math.round(Number(p.price) * 100) / 100) || 0,
    stock: Math.max(0, Math.floor(Number(p.stock))) || 0,
    short: str(p.short, 300), long: str(p.long, 3000),
    medidas: str(p.medidas, 40) || undefined,
    orientacion: ["vertical", "horizontal"].includes(p.orientacion) ? p.orientacion : undefined,
    img: str(p.img, 300), img2: str(p.img2, 300) || undefined, video: str(p.video, 300) || undefined
  })).filter((p) => p.id && p.title && ids.has(p.section));
  return { sections, products, groups, texts, updated: new Date().toISOString() };
}

// ---------- Guardar una foto o un vídeo ----------
// Con R2 (MEDIA) se guarda allí; si no, en KV (DATA), con un límite de 24 MB.
async function store(env, type, size, getStream, getBuffer, waitUntil) {
  const ext = TYPES[type];
  if (!ext) return json({ error: "Tipo de archivo no permitido. Usa JPG, PNG, WEBP o vídeo MP4/WEBM/MOV." }, 415);
  const max = env.MEDIA ? (type.startsWith("video/") ? MAX_VIDEO : MAX_IMAGE) : Math.min(MAX_KV, type.startsWith("video/") ? MAX_VIDEO : MAX_IMAGE);
  if (size > max) return json({ error: `El archivo es demasiado grande (máximo ${Math.round(max / 1048576)} MB).` }, 413);
  const key = `uploads/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}.${ext}`;
  if (env.MEDIA && !env.GITHUB_TOKEN) {
    await env.MEDIA.put(key, getStream(), { httpMetadata: { contentType: type } });
  } else {
    const buf = await getBuffer();
    if (buf.byteLength > max) return json({ error: `El archivo es demasiado grande (máximo ${Math.round(max / 1048576)} MB).` }, 413);
    if (env.MEDIA) await env.MEDIA.put(key, buf, { httpMetadata: { contentType: type } });
    else await env.DATA.put(`media:${key}`, buf, { metadata: { type } });
    waitUntil?.(backupMedia(env, key, buf));
  }
  return json({ ok: true, url: `/media/${key}` });
}

// ---------- Rutas ----------
export async function onRequest({ request, env, params, waitUntil }) {
  const path = (params.path || []).join("/");
  const method = request.method;

  try {
    if (path === "catalog" && method === "GET") {
      if (!env.DATA) return json({ empty: true });
      let data = await env.DATA.get("catalog");
      if (data) {
        // si a algún producto le falta su código (AL001…), se le pone y se guarda
        const c = JSON.parse(data);
        if (faltanCodigos(c.products)) {
          c.ultimos = ponerCodigos(c.products, [], c.ultimos);
          delete c.contadores;
          data = JSON.stringify(c);
          await env.DATA.put("catalog", data);
        }
      }
      return data ? new Response(data, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } })
                  : json({ empty: true });   // aún no se ha guardado nada: la web usa su catálogo de partida
    }

    // --- pago con Stripe (abierto a los clientes) ---
    if (path === "checkout" && method === "POST") {
      const { status, ...body } = await createCheckout(request, env);
      return json(body, status);
    }
    if (path === "order" && method === "GET") {
      const { status, ...body } = await getOrder(new URL(request.url).searchParams.get("id"), env);
      return json(body, status);
    }
    if (path === "stripe-webhook" && method === "POST") {
      const { status, ...body } = await webhook(request, env);
      return json(body, status);
    }

    if (path === "session" && method === "GET") {
      return json({ admin: await isAdmin(request, env), configured: Boolean(env.ADMIN_PASSWORD && env.DATA) });
    }

    if (path === "login" && method === "POST") {
      if (!env.ADMIN_PASSWORD) return json({ error: "Falta configurar la contraseña en Cloudflare." }, 503);
      const { password } = await request.json().catch(() => ({}));
      // se aceptan mayúsculas/minúsculas, acentos y espacios de más
      if (!sameText(normalize(password), normalize(env.ADMIN_PASSWORD))) {
        await new Promise((r) => setTimeout(r, 800));   // frena los intentos a ciegas
        return json({ error: "Contraseña incorrecta" }, 401);
      }
      const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
      const value = `${exp}.${await hmac(env.ADMIN_PASSWORD, exp)}`;
      const secure = new URL(request.url).protocol === "https:" ? " Secure;" : "";
      return json({ ok: true }, 200, {
        "set-cookie": `${COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly;${secure} SameSite=Lax; Max-Age=${SESSION_HOURS * 3600}`
      });
    }

    if (path === "logout" && method === "POST") {
      return json({ ok: true }, 200, { "set-cookie": `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });
    }

    // --- a partir de aquí, solo con sesión de edición ---
    if (!(await isAdmin(request, env))) return json({ error: "Hay que entrar con la contraseña." }, 401);

    if (path === "catalog" && method === "PUT") {
      const catalog = cleanCatalog(await request.json());
      // los códigos (AL001…) no cambian nunca y no se repiten
      const repe = codigoRepetido(catalog.products);
      if (repe) return json({ error: `El código ${repe} ya lo tiene otro tebeo. Pon otro distinto.` }, 400);
      const antes = JSON.parse((await env.DATA.get("catalog")) || "{}");
      catalog.ultimos = ponerCodigos(catalog.products, antes.products, antes.ultimos);
      await env.DATA.put("catalog", JSON.stringify(catalog));
      // copia de seguridad de cada versión guardada (se conservan 90 días)
      const backup = `backup:${Date.now()}`;
      await env.DATA.put(backup, JSON.stringify(catalog), { expirationTtl: 60 * 60 * 24 * 90 });
      waitUntil?.(backupCatalog(env, catalog));
      return json({ ok: true, updated: catalog.updated, codigos: Object.fromEntries(catalog.products.map((p) => [p.id, p.codigo])) });
    }

    if (path === "upload" && method === "POST") {
      const type = (request.headers.get("content-type") || "").split(";")[0].trim();
      const size = Number(request.headers.get("content-length") || 0);
      return await store(env, type, size, () => request.body, () => request.arrayBuffer(), waitUntil);
    }

    if (path === "ventas" && method === "GET") {
      const { status, ...body } = await listSales(env);
      return json(body, status);
    }

    if (path === "devolver" && method === "POST") {
      const { id, importe } = await request.json().catch(() => ({}));
      const { status, ...body } = await devolver(env, id, importe);
      return json(body, status);
    }

    if (path === "devolver" && method === "GET") {
      const { status, ...body } = await puedeDevolver(env);
      return json(body, status);
    }

    if (path === "enviado" && method === "POST") {
      const { id, enviado } = await request.json().catch(() => ({}));
      if (!/^cs_[A-Za-z0-9_]{5,200}$/.test(String(id || ""))) return json({ error: "Venta no válida" }, 400);
      if (enviado) await env.DATA.put(`enviado:${id}`, new Date().toISOString());
      else await env.DATA.delete(`enviado:${id}`);
      return json({ ok: true });
    }

    if (path === "upload-url" && method === "POST") {
      const { url } = await request.json().catch(() => ({}));
      let src;
      try { src = new URL(String(url || "").trim()); } catch { return json({ error: "Ese enlace no es válido." }, 400); }
      if (!/^https?:$/.test(src.protocol)) return json({ error: "Ese enlace no es válido." }, 400);
      const res = await fetch(src.toString(), { headers: { accept: "image/*" }, redirect: "follow" }).catch(() => null);
      if (!res || !res.ok) return json({ error: "No se ha podido descargar la foto de ese enlace." }, 400);
      const type = (res.headers.get("content-type") || "").split(";")[0].trim();
      if (!type.startsWith("image/")) return json({ error: "Ese enlace no es una foto (tiene que ser JPG, PNG o WEBP)." }, 415);
      const buf = await res.arrayBuffer();
      return await store(env, type, buf.byteLength, () => buf, () => buf, waitUntil);
    }

    return json({ error: "No encontrado" }, 404);
  } catch (err) {
    return json({ error: err.message || "Error" }, 400);
  }
}
