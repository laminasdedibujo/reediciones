/* =========================================================
   Código de referencia de cada producto: dos letras, dos números,
   un guion y dos números más. Por ejemplo: AL01-01, AL01-02…
     AL = Almanaques · CO = Colecciones · CC = Cuentos Cisne
     IN = Tebeos infantiles · AV = Aventuras completas de Selección Aventurera
     OA = Otras aventuras completas · OC = Otros cuentos
   - Se pone solo al guardar un producto nuevo (el siguiente libre).
   - Se puede cambiar a mano en el modo edición.
   - Un código no cambia hasta que alguien lo cambia a mano, y no se
     repite: aunque se borre un producto, su número no se vuelve a usar.
   ========================================================= */
export const PREFIJOS = { almanaques: "AL", colecciones: "CO", historias: "CC", otros: "IN",
  "seleccion-aventurera": "AV", "otras-aventuras": "OA", "otros-cuentos": "OC" };
export const SERIES = { AL: "Almanaques", CO: "Colecciones", CC: "Cuentos Cisne", IN: "Tebeos infantiles",
  AV: "Aventuras completas de Selección Aventurera", OA: "Otras aventuras completas", OC: "Otros cuentos" };
export const CODIGO_RE = /^[A-Z]{2}\d{2}-\d{2}$/;

// secciones nuevas que se creen más adelante: las dos primeras letras de su nombre
export const prefijoDe = (sectionId) =>
  PREFIJOS[sectionId] || (String(sectionId || "").replace(/[^a-z]/gi, "").slice(0, 2).toUpperCase() + "XX").slice(0, 2);

export const serieDe = (codigo, sectionTitle = "") => SERIES[String(codigo || "").slice(0, 2)] || sectionTitle || "";

const dos = (n) => String(n).padStart(2, "0");
const valor = (c) => Number(c.slice(2, 4)) * 100 + Number(c.slice(5, 7));          // AL01-05 → 105
const siguiente = (v) => { let g = Math.floor(v / 100), s = (v % 100) + 1; if (s > 99) { g++; s = 1; } return Math.max(g, 1) * 100 + s; };

/* Deja el código bien escrito (mayúsculas, sin espacios). Convierte también el
   formato antiguo de tres números (AL007 → AL01-07). Si no vale, devuelve "". */
export function normalizar(c) {
  const t = String(c || "").toUpperCase().replace(/\s+/g, "").replace(/[–—_]/g, "-");
  if (CODIGO_RE.test(t)) return t;
  const m = /^([A-Z]{2})(\d{2})(\d{2})$/.exec(t);              // AL0101 → AL01-01
  if (m) return `${m[1]}${m[2]}-${m[3]}`;
  const viejo = /^([A-Z]{2})(\d{3})$/.exec(t);                  // AL007 (formato antiguo)
  if (viejo) { const n = Number(viejo[2]); if (n >= 1) return `${viejo[1]}${dos(Math.floor((n - 1) / 99) + 1)}-${dos((n - 1) % 99 + 1)}`; }
  return "";
}

// ¿Hay que poner o arreglar algún código?
export const faltanCodigos = (products) => (products || []).some((p) => !CODIGO_RE.test(p.codigo || ""));

/* Pone código a los productos que no lo tienen.
   anteriores: los productos que había guardados (para no perder ningún código)
   ultimos: el código más alto usado de cada letra ({ AL: "AL01-20" })
   Devuelve los «ultimos» nuevos. */
export function ponerCodigos(products, anteriores = [], ultimos = {}) {
  const max = {};
  const subir = (c) => { const pre = c.slice(0, 2); max[pre] = Math.max(max[pre] || 100, valor(c)); };
  for (const c of Object.values(ultimos || {})) if (CODIGO_RE.test(c)) subir(c);
  const viejo = new Map();
  for (const p of anteriores || []) { const c = normalizar(p?.codigo); if (c) { viejo.set(p.id, c); subir(c); } }
  const usados = new Set();
  for (const p of products) {
    const c = [normalizar(p.codigo), viejo.get(p.id)].find((x) => x && !usados.has(x));
    if (c) { p.codigo = c; usados.add(c); subir(c); } else delete p.codigo;
  }
  for (const p of products) {
    if (p.codigo) continue;
    const pre = prefijoDe(p.section);
    let v = max[pre] || 100, c;
    do { v = siguiente(v); c = `${pre}${dos(Math.floor(v / 100))}-${dos(v % 100)}`; } while (usados.has(c));
    p.codigo = c; usados.add(c); max[pre] = v;
  }
  return Object.fromEntries(Object.entries(max).map(([pre, v]) => [pre, `${pre}${dos(Math.floor(v / 100))}-${dos(v % 100)}`]));
}

// Códigos repetidos (dos productos con el mismo): devuelve el primero que encuentre
export function codigoRepetido(products) {
  const vistos = new Set();
  for (const p of products) {
    const c = normalizar(p.codigo);
    if (!c) continue;
    if (vistos.has(c)) return c;
    vistos.add(c);
  }
  return "";
}
