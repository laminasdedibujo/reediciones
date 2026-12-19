/* =========================================================
   Código de referencia de cada producto: dos letras y tres números.
     AL = Almanaques · CO = Colecciones · AV = Aventuras completas
     IN = Cómics infantiles
   Los números van seguidos (AL001, AL002…). Un código no cambia nunca:
   aunque se borre un producto, su número no se vuelve a usar.
   ========================================================= */
export const PREFIJOS = { almanaques: "AL", colecciones: "CO", historias: "AV", otros: "IN" };
export const SERIES = { AL: "Almanaques", CO: "Colecciones", AV: "Aventuras completas", IN: "Cómics infantiles" };
export const CODIGO_RE = /^[A-Z]{2}\d{3,}$/;

// secciones nuevas que se creen más adelante: las dos primeras letras de su nombre
export const prefijoDe = (sectionId) =>
  PREFIJOS[sectionId] || (String(sectionId || "").replace(/[^a-z]/gi, "").slice(0, 2).toUpperCase() + "XX").slice(0, 2);

export const serieDe = (codigo, sectionTitle = "") => SERIES[String(codigo || "").slice(0, 2)] || sectionTitle || "";

/* Pone código a los productos que no lo tienen.
   anteriores: los productos que había guardados (para no perder ningún código)
   contadores: el último número usado de cada letra ({ AL: 20, IN: 10 })
   Devuelve los contadores nuevos. */
export function ponerCodigos(products, anteriores = [], contadores = {}) {
  const cont = { ...(contadores || {}) };
  const subir = (c) => { const pre = c.slice(0, 2), n = Number(c.slice(2)); cont[pre] = Math.max(cont[pre] || 0, n); };
  const viejo = new Map();
  for (const p of anteriores || []) if (CODIGO_RE.test(p?.codigo || "")) { viejo.set(p.id, p.codigo); subir(p.codigo); }
  const usados = new Set();
  for (const p of products) {
    const c = [p.codigo, viejo.get(p.id)].find((x) => CODIGO_RE.test(x || "") && !usados.has(x));
    if (c) { p.codigo = c; usados.add(c); subir(c); } else delete p.codigo;
  }
  for (const p of products) {
    if (p.codigo) continue;
    const pre = prefijoDe(p.section);
    do { cont[pre] = (cont[pre] || 0) + 1; p.codigo = pre + String(cont[pre]).padStart(3, "0"); } while (usados.has(p.codigo));
    usados.add(p.codigo);
  }
  return cont;
}
