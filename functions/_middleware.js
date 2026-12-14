/* =========================================================
   Se ejecuta en Cloudflare antes de servir cada página.

   1. TIENDA CERRADA: mientras TIENDA_ABIERTA sea false, la tienda
      (/tienda) solo la ve quien ha entrado con la contraseña
      (botón «Editar»). El resto de visitantes vuelve a la
      página de «Muy pronto».
   2. WhatsApp y las demás apps necesitan la dirección COMPLETA de
      la imagen de vista previa: aquí se completa sola.
   ========================================================= */
const TIENDA_ABIERTA = false;

const COOKIE = "reed_admin";

async function hmac(secret, text) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]));
}

async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split(".");
  if (!exp || !sig || Date.now() > Number(exp)) return false;
  const good = await hmac(env.ADMIN_PASSWORD, exp);
  if (good.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (!TIENDA_ABIERTA && /^\/tienda(\.html)?\/?$/.test(url.pathname) && !(await isAdmin(request, env))) {
    return new Response(null, { status: 302, headers: { location: "/", "cache-control": "no-store" } });
  }

  const response = await context.next();
  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/html")) return response;

  const origin = url.origin;
  const absolute = {
    element(el) {
      const value = el.getAttribute("content") || "";
      if (value.startsWith("/")) el.setAttribute("content", origin + value);
    }
  };
  const out = new HTMLRewriter()
    .on('meta[property="og:image"]', absolute)
    .on('meta[property="og:url"]', absolute)
    .transform(response);
  if (/^\/tienda/.test(url.pathname)) {
    const res = new Response(out.body, out);
    res.headers.set("cache-control", "no-store");
    return res;
  }
  return out;
}
