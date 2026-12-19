/* =========================================================
   Se ejecuta en Cloudflare antes de servir cada página.

   1. Las direcciones antiguas de la tienda (/tienda) llevan a la portada.
      (La antigua página de «Muy pronto» está guardada en proximamente.html.)
   2. WhatsApp y las demás apps necesitan la dirección COMPLETA de
      la imagen de vista previa: aquí se completa sola.
   ========================================================= */
export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (/^\/tienda(\.html)?\/?$/.test(url.pathname)) {
    return Response.redirect(`${url.origin}/${url.search}`, 301);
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
  return new HTMLRewriter()
    .on('meta[property="og:image"]', absolute)
    .on('meta[property="og:url"]', absolute)
    .transform(response);
}
