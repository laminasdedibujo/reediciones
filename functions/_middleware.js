/* =========================================================
   WhatsApp y las demás apps necesitan la dirección COMPLETA de la
   imagen de vista previa (https://tu-web/img/compartir.jpg).
   Este paso la completa sola con la dirección real de la web,
   así funciona igual en reediciones.pages.dev o en tu dominio.
   ========================================================= */
export async function onRequest(context) {
  const response = await context.next();
  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/html")) return response;

  const origin = new URL(context.request.url).origin;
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
