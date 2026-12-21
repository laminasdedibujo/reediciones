/* =========================================================
   reediciones.com · Tienda de tebeos clásicos
   Todo funciona en el navegador. El carrito se guarda en
   localStorage para que no se pierda al recargar la página.
   ========================================================= */

// ---------- Grandes bloques de la página ----------
const GROUPS = [
  { id: "reediciones", eyebrow: "Catálogo", title: "Reediciones",
    desc: "Copias nuevas y fieles de los tebeos originales. Pulsa «Comprar» en los que quieras." },
  { id: "originales", eyebrow: "Catálogo", title: "Tebeos infantiles",
    desc: "Pulsa «Comprar» en los que quieras." },
  { id: "extra", eyebrow: "Más cosas", title: "Láminas y más",
    desc: "Láminas, ilustraciones y otros artículos." }
];

// ---------- Textos de la página (se cambian desde el modo edición) ----------
// Cada texto sale donde la página tiene data-text="clave".
const TEXTS = {
  heroTitle: "Reediciones de\nlos tebeos de los años 40 y 50",
  heroSub: "Elige qué tipo de tebeo buscas.",
  stripHint: "👆 Pulsa en un tebeo para verlo y comprarlo",
  aboutText: "Tebeos clásicos para lectores de todas las edades.",
  contact: "coleccionesbarcelona@gmail.com\nTel. +34 634 560 137"
};

// ---------- Secciones (en el orden en que aparecen en la página) ----------
// Estos son los datos de partida. Cuando la web está en Cloudflare, el catálogo
// se carga del modo edición y estos datos solo se usan si aún no hay nada guardado.
// group: "reediciones", "originales" o "extra" · shape: forma de las portadas
let SECTIONS = [
  { id: "almanaques", group: "reediciones", title: "Almanaques", shape: "vertical",
    desc: "Los números especiales de cada año, con sus portadas a todo color." },
  { id: "colecciones", group: "reediciones", title: "Colecciones", shape: "horizontal",
    desc: "Series de cuadernos de aventuras para leer de principio a fin." },
  { id: "historias", group: "reediciones", title: "Cuentos Cisne", menu: "Cuentos Cisne", shape: "vertical",
    desc: "" },
  { id: "otros", group: "originales", title: "Tebeos infantiles de la época", shape: "horizontal",
    desc: "Cuadernillos de historietas, con su portada a todo color y sus viñetas en blanco y negro." },
  { id: "seleccion-aventurera", group: "reediciones", title: "Aventuras completas de Selección Aventurera", menu: "Selección Aventurera", shape: "vertical", desc: "" },
  { id: "otras-aventuras", group: "reediciones", title: "Otras aventuras completas", menu: "Otras aventuras", shape: "vertical", desc: "" },
  { id: "otros-cuentos", group: "reediciones", title: "Otros cuentos", menu: "Otros cuentos", shape: "vertical", desc: "" }
];

// ---------- Catálogo (edita aquí productos, precios y stock) ----------
// Catálogo de partida. En cuanto se guarda algo desde el modo edición de la web
// («Editar» abajo del todo), manda lo guardado y esta lista deja de usarse.
// img = portada · img2 = foto del interior (en la ficha se van alternando solas)
// Cómics infantiles (cuadernillos apaisados): sección «otros» de «Cómics infantiles»
const INF = (id, title, series, short) => ({
  id: `inf-${id}`, section: "otros", title, series, price: 3,
  img: `img/infantiles/${id}-portada.jpg`, img2: `img/infantiles/${id}-interior.jpg`,
  short, long: `Reedición facsímil del cuadernillo infantil «${title}», con su portada a todo color y sus historietas en blanco y negro.`
});
const ALM = (id, year, title, interior, short) => ({
  id: `alm-${id}`, section: "almanaques", year, title,
  img: `img/almanaques/${id}-portada.jpg`, img2: `img/almanaques/${id}-interior.jpg`,
  short, long: `Reedición facsímil del ${title}, con su portada a todo color y sus historietas en blanco y negro.${interior ? ` Dentro, entre otras, la aventura «${interior}».` : ""}`
});
let PRODUCTS = [
  ALM("julio-y-ricardo-1944", 1944, "Aventuras extraordinarias de Julio y Ricardo, con almanaque para 1944", "", "Julio y Ricardo contra una banda de contrabandistas, entre tabernas y barcos."),
  ALM("julio-y-ricardo-1946", 1946, "Almanaque Julio y Ricardo para 1946", "El explorador perdido", "Julio y Ricardo, en busca de un explorador perdido en la selva."),
  ALM("pequeno-luchador-1950", 1950, "Almanaque El Pequeño Luchador 1950", "Una aventura de Fred y «Matón»", "Fred y «Matón» en el Oeste, entre indios iroqueses."),
  ALM("jorge-y-fernando-1950", 1950, "Almanaque Jorge y Fernando 1950", "", "Jorge y Fernando, aventuras en la selva africana."),
  ALM("jorge-y-fernando-1951", 1951, "Almanaque Jorge y Fernando 1951", "", "Jorge y Fernando, a lomos de un elefante en plena jungla."),
  ALM("pequeno-luchador-1952", 1952, "Almanaque El Pequeño Luchador 1952", "Aguas turbulentas", "Tiroteo en el Oeste con El Pequeño Luchador y «Matón»."),
  ALM("hombre-de-piedra-1953", 1953, "Almanaque de El Hombre de Piedra 1953", "El monstruo", "Purk, El Hombre de Piedra, contra un monstruo de la selva."),
  ALM("chispita-1953", 1953, "Almanaque Chispita 1953", "En la selva del terror", "Chispita sueña que viaja a la selva africana con Relámpago."),
  ALM("pequeno-luchador-1955", 1955, "Almanaque El Pequeño Luchador 1955", "El Búfalo Negro", "El Pequeño Luchador frente al bandido Búfalo Negro."),
  ALM("as-de-espadas-1955", 1955, "Almanaque El As de Espadas 1955", "El hombre de la diligencia", "El As de Espadas contra los bandidos. Con historietas cómicas."),
  ALM("hombre-de-piedra-1956", 1956, "Almanaque El Hombre de Piedra 1956", "El rey monstruo", "El Hombre de Piedra se enfrenta al monstruoso hombre-tiburón."),
  ALM("espadachin-enmascarado-1956", 1956, "Almanaque El Espadachín Enmascarado 1956", "El pájaro nocturno", "El Espadachín Enmascarado, espada en mano, contra los traidores."),
  ALM("juan-centella-1956", 1956, "Almanaque Juan Centella 1956", "", "Juan Centella, el forzudo justiciero, en una aventura del Oeste."),
  ALM("pantera-negra-1957", 1957, "Almanaque Pantera Negra de 1957", "El volcán rojo", "Pantera Negra dentro de un volcán. Con pasatiempos y «Cómo aprender a dibujar»."),
  ALM("chispita-1957", 1957, "Almanaque Chispita 1957", "¿Cuál de los dos?", "Chispita a caballo, en busca de un fuerte en ruinas."),
  ALM("pequeno-heroe-1958", 1958, "Almanaque El Pequeño Héroe 1958", "", "Miki, el Pequeño Héroe, con los Rangers de Nevada."),
  ALM("puno-de-hierro-1958", 1958, "Almanaque Puño de Hierro 1958", "La última gesta", "Puño de Hierro a capa y espada. Con «Pepe el Escultorcete» y más historietas."),
  ALM("pequeno-heroe-1959", 1959, "Almanaque Pequeño Héroe 1959", "", "El capitán Miki, ranger, contra los ladrones de una mina de oro."),
  ALM("pantera-negra-1960", 1960, "Almanaque Pantera Negra 1960", "", "Pantera Negra y su pantera, aventuras en la jungla."),
  ALM("almanaques-unidos-1961", 1961, "Almanaques Unidos 1961: Rayo de la Selva y Piel de Lobo", "El bisonte blanco", "Rayo de la Selva y Piel de Lobo, dos héroes en un mismo almanaque."),
  INF("blancanieves", "Blancanieves y los siete enanitos", "Gran colección de aventuras gráficas", "El cuento de siempre, en viñetas: Blancanieves en la casita de los enanitos."),
  INF("covadonga", "Covadonga: La cueva del milagro", "", "Santiago y Javier, caballeros cristianos, en la batalla de Covadonga."),
  INF("macana-en-el-oeste", "Macana en el Oeste", "", "Macana se las ve con Pepito, el matón más matón del Oeste."),
  INF("en-busca-de-la-flor", "En busca de la flor", "Biblioteca Infantil", "Rabanito y Pimiento rescatan a Cebollita de las berenjenas salvajes."),
  INF("el-formidable-melon", "El formidable Melón", "Biblioteca Infantil", "El fanfarrón Melón contra Rabanito, Cebollita y Pimiento."),
  INF("carrera-pedestre", "Carrera pedestre", "Biblioteca Infantil", "Rabanito gana la carrera, aunque Pimiento le prepare mil trucos."),
  INF("tontolote-barbudo", "Tontolote barbudo", "Colección Acrobática Infantil", "Tontolote y Pirulo, payasos de circo, entre osos y elefantes."),
  INF("carreras-de-galgos", "Carreras de galgos", "Colección Acrobática Infantil", "Tontolote y Pirulo armando lío en las carreras de galgos."),
  INF("la-senora-trompa", "La Sra. Trompa", "Biblioteca especial para niños", "Hipo y Monito ayudan a la señora Trompa, una elefanta muy rica."),
  INF("maquina-canon", "Máquina cañón", "Biblioteca especial para niños", "Hipo, Monito y sus amigos con una máquina que dispara a lo loco.")
].map((p) => ({ price: 8, stock: 5, ...p }));

// ---------- Tira de portadas que van pasando ----------
// Pasan todos los productos con foto, los más nuevos primero.
const STRIP = { secondsPerCover: 4 };

// Envío: 7 € por pedido, solo a la España peninsular (igual en functions/_lib/stripe.js)
const SHIPPING_COST = 7;
const isPeninsular = (cp) => {
  const c = String(cp || "").replace(/\s/g, "");
  if (!/^\d{5}$/.test(c)) return false;
  const prov = Number(c.slice(0, 2));
  return prov >= 1 && prov <= 50 && ![7, 35, 38].includes(prov);
};
const STORAGE_KEY = "kiosco-carrito";

// ---------- Utilidades ----------
const $ = (sel, root = document) => root.querySelector(sel);
const money = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const fmt = (n) => money.format(n);
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sectionOf = (p) => SECTIONS.find((s) => s.id === p.section);
const metaText = (p) => p.series ? `Colección «${p.series}»`
  : p.section === "almanaques" && p.year ? `Almanaque · ${p.year}`
  : [sectionOf(p)?.title, p.year].filter(Boolean).join(" · ");
const attr = (s) => escapeHTML(s || "");

// ---------- Estado del carrito ----------
let cart = loadCart();         // { idProducto: cantidad }

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return Object.fromEntries(
      Object.entries(saved)
        .filter(([id, q]) => byId(id) && q > 0)
        .map(([id, q]) => [id, Math.min(q, byId(id).stock)])
    );
  } catch { return {}; }
}
function saveCart() { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }

const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const subtotal = () => Object.entries(cart).reduce((sum, [id, q]) => sum + byId(id).price * q, 0);

function setQty(id, qty) {
  const p = byId(id);
  const prev = cart[id] || 0;
  qty = Math.max(0, Math.min(qty, p.stock));
  if (qty === 0) delete cart[id]; else cart[id] = qty;
  saveCart();
  renderAll();
  if (qty > prev && prev === 0) toast("✓ Añadido al carrito", true);
  else if (qty > prev && qty === p.stock) toast(`Has añadido todas las unidades disponibles (${p.stock})`);
  else if (qty === 0 && prev > 0) toast("Quitado del carrito");
  if (qty > prev) bumpCart();
}

// ---------- Piezas reutilizables ----------
const coverHTML = (p, extraClass = "") => p.img
  ? `<img class="photo ${extraClass}" src="${attr(p.img)}" alt="Portada de ${escapeHTML(p.title)}" loading="lazy">`
  : `<span class="photo no-photo ${extraClass}">Sin foto</span>`;

function buyControlsHTML(p, size = "") {
  const q = cart[p.id] || 0;
  if (p.stock === 0) return `<button class="btn btn-disabled btn-block ${size}" disabled>Agotado</button>`;
  if (q === 0) {
    return `<button type="button" class="btn btn-buy btn-block ${size}" data-add="${p.id}" aria-label="Comprar ${escapeHTML(p.title)}: añadir al carrito">
      <span aria-hidden="true">🛒</span> Comprar</button>`;
  }
  return `
    <div class="in-cart ${size}">
      <div class="stepper" role="group" aria-label="Cantidad de ${escapeHTML(p.title)}">
        <button type="button" data-dec="${p.id}" aria-label="Quitar uno">−</button>
        <span class="stepper-value" aria-live="polite">${q}</span>
        <button type="button" data-inc="${p.id}" aria-label="Añadir uno" ${q >= p.stock ? "disabled" : ""}>+</button>
      </div>
      <span class="in-cart-label">✓ En el carrito</span>
    </div>`;
}

function stockHTML(p) {
  if (p.stock === 0) return `<span class="stock out">Sin stock</span>`;
  if (p.stock <= 3) return `<span class="stock low">${p.stock === 1 ? "¡Solo queda 1!" : `¡Solo quedan ${p.stock}!`}</span>`;
  return `<span class="stock ok">En stock</span>`;
}

// ---------- Catálogo por secciones ----------
function cardHTML(p) {
  return `
    <article class="card">
      <div class="admin-only admin-card-tools">
        <button type="button" class="btn btn-admin" data-edit-product="${attr(p.id)}" aria-label="Editar producto: ${attr(p.title)}">✏️ Editar</button>
        <button type="button" class="btn btn-admin danger" data-delete-product="${attr(p.id)}" aria-label="Borrar producto: ${attr(p.title)}">🗑 Borrar</button>
        <button type="button" class="btn btn-admin move" data-move-product="${attr(p.id)}" data-dir="-1" aria-label="Mover antes: ${attr(p.title)}">◀</button>
        <button type="button" class="btn btn-admin move" data-move-product="${attr(p.id)}" data-dir="1" aria-label="Mover después: ${attr(p.title)}">▶</button>
      </div>
      <button type="button" class="card-cover" data-detail="${attr(p.id)}" aria-label="Ver detalles de ${escapeHTML(p.title)}">
        ${coverHTML(p)}${p.img2 ? `<span class="two-photos">📖 Ver por dentro</span>` : ""}
        ${p.video ? '<span class="video-badge">▶ Con vídeo</span>' : ""}
      </button>
      <div class="card-body">
        <p class="card-meta">${escapeHTML(metaText(p))}</p>
        <h4 class="card-title"><button type="button" class="link-btn" data-detail="${attr(p.id)}">${escapeHTML(p.title)}</button></h4>
      </div>
      <div class="buy-box">
        <div class="buy-row">
          <div class="price-col">
            <span class="price">${fmt(p.price)}</span>
            <p class="card-stock">${stockHTML(p)}</p>
          </div>
          <div class="buy-col">
            <div class="card-actions">${buyControlsHTML(p)}</div>
          </div>
        </div>
      </div>
    </article>`;
}

function comingSoonHTML() {
  return `
    <div class="coming-soon">
      <div class="ghosts" aria-hidden="true"><span></span><span></span><span></span></div>
      <p><strong>Próximamente.</strong> Muy pronto tendremos aquí nuevos tebeos.</p>
    </div>`;
}

function renderCatalog() {
  $("#catalog").innerHTML = GROUPS.map((g, gi) => {
    const sections = SECTIONS.filter((s) => s.group === g.id);
    if (!sections.length) return "";
    return `
    <section class="group${gi % 2 ? " group-alt" : ""}" id="${g.id}" aria-labelledby="g-${g.id}">
      <div class="container">
        <header class="group-head">
          <p class="eyebrow">${escapeHTML(g.eyebrow)}</p>
          <h2 id="g-${g.id}">${escapeHTML(g.title)}</h2>
          <p>${escapeHTML(g.desc)}</p>
          <div class="admin-only admin-shelf-tools">
            <button type="button" class="btn btn-admin" data-edit-group="${g.id}" aria-label="Editar el título del bloque ${attr(g.title)}">✏️ Editar este título</button>
          </div>
        </header>
        ${sections.map((s) => {
          const items = PRODUCTS.filter((p) => p.section === s.id);
          return `
          <section class="shelf" id="${attr(s.id)}" aria-labelledby="h-${attr(s.id)}">
            <header class="shelf-head">
              <h3 id="h-${attr(s.id)}"><span class="dot" aria-hidden="true"></span>${escapeHTML(s.title)}
                ${items.length ? `<span class="count">${items.length}</span>` : ""}</h3>
              <p>${escapeHTML(s.desc)}</p>
              <div class="admin-only admin-shelf-tools">
                <button type="button" class="btn btn-admin add" data-add-product="${attr(s.id)}" aria-label="Añadir producto en la sección ${attr(s.title)}">＋ Añadir producto aquí</button>
                <button type="button" class="btn btn-admin" data-edit-section="${attr(s.id)}" aria-label="Editar la sección ${attr(s.title)}">✏️ Editar sección</button>
                <button type="button" class="btn btn-admin move" data-move-section="${attr(s.id)}" data-dir="-1" aria-label="Subir la sección ${attr(s.title)}">▲ Subir</button>
                <button type="button" class="btn btn-admin move" data-move-section="${attr(s.id)}" data-dir="1" aria-label="Bajar la sección ${attr(s.title)}">▼ Bajar</button>
                ${items.length ? "" : `<button type="button" class="btn btn-admin danger" data-delete-section="${attr(s.id)}" aria-label="Borrar la sección ${attr(s.title)}">🗑 Borrar sección</button>`}
              </div>
            </header>
            ${items.length
              ? `<div class="grid shape-${s.shape}">${items.map(cardHTML).join("")}</div>`
              : comingSoonHTML()}
          </section>`;
        }).join("")}
      </div>
    </section>`;
  }).join("");
}

// ---------- Tarjetas de tipos de tebeo ----------
const COLORS = ["blue", "green", "orange", "red", "purple", "teal"];
function categoryList() {
  // una tarjeta por sección; las de «Tebeos infantiles» se juntan en una sola
  const list = [];
  SECTIONS.forEach((s) => {
    if (s.group === "originales") {
      let c = list.find((x) => x.target === "originales");
      if (!c) {
        const g = GROUPS.find((x) => x.id === "originales");
        list.push(c = { title: g.title, menu: g.title, target: "originales", sections: [] });
      }
      c.sections.push(s.id);
    } else list.push({ title: s.title, menu: s.menu || s.title, target: s.id, sections: [s.id] });
  });
  return list;
}
function renderCategories() {
  $("#categories").innerHTML = categoryList().map((c, i) => {
    const items = PRODUCTS.filter((p) => c.sections.includes(p.section));
    const covers = items.filter((p) => p.img).slice(0, 3).map((p) => `<img src="${attr(p.img)}" alt="">`).join("");
    const prices = [...new Set(items.map((p) => p.price))];
    // siempre «Desde» y el precio más barato de lo que hay en ese cuadrado
    const priceText = prices.length ? `Desde ${String(Math.min(...prices)).replace(".", ",")}&nbsp;€` : "";
    return `
      <a class="category cat-${COLORS[i % COLORS.length]}${items.length ? "" : " is-empty"}" href="#${attr(c.target)}">
        <span class="category-covers" aria-hidden="true">${covers || "<span></span><span></span><span></span>"}</span>
        <span class="category-title${c.title.length > 28 ? " is-long" : ""}">${escapeHTML(c.title)}</span>
        <span class="category-info">${items.length
          ? `${priceText} <span class="arrow" aria-hidden="true">→</span>`
          : "Próximamente"}</span>
      </a>`;
  }).join("") + PLACEHOLDER_TILES.map((t) => `
      <div class="category is-empty is-placeholder" aria-label="${attr(t)}: próximamente">
        <span class="category-covers" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="category-title">${escapeHTML(t)}</span>
        <span class="category-info">Próximamente</span>
      </div>`).join("");
}
// Cuadrados que aún no tienen sección (para completar 8). Cuando se cree la sección, se quita su nombre de aquí.
const PLACEHOLDER_TILES = ["Otras aventuras"];

// ---------- Tira de portadas en movimiento ----------
function renderStrip() {
  const viewport = $("#strip");
  const items = PRODUCTS.filter((p) => p.img).slice().reverse();
  $(".strip").hidden = !items.length;
  if (!items.length) return;
  const label = (p) => `${Number.isInteger(p.price) ? p.price + "&nbsp;€" : fmt(p.price)} · Comprar`;
  const itemHTML = (p, hidden) => `
    <button type="button" class="strip-item" data-detail="${attr(p.id)}" ${hidden ? 'tabindex="-1" aria-hidden="true"' : `aria-label="${escapeHTML(p.title)}, ${fmt(p.price)}. Ver y comprar"`}>
      <img src="${attr(p.img)}" alt="">
      <span class="strip-price">${label(p)}</span>
    </button>`;
  // la lista va dos veces seguidas para que la tira no tenga fin
  viewport.innerHTML = `<div class="strip-track" style="--duration:${Math.max(items.length, 6) * STRIP.secondsPerCover}s">
    ${items.map((p) => itemHTML(p, false)).join("")}${items.map((p) => itemHTML(p, true)).join("")}
  </div>`;
}

// Fila «Un adelanto de lo que llega…»: todas las portadas en una sola línea, pasando despacio.
// Al pulsar una se abre su ficha para comprarla.
function renderPeek() {
  const items = PRODUCTS.filter((p) => p.img);
  const section = $(".peek");
  section.hidden = !items.length;
  if (!items.length) return;
  const one = (p, copy) => `<button type="button" data-detail="${attr(p.id)}" ${copy ? 'tabindex="-1" aria-hidden="true"' : `aria-label="${escapeHTML(p.title)}. Ver y comprar"`}><img src="${attr(p.img)}" alt="" loading="lazy"></button>`;
  const track = $("#peekTrack");
  const key = items.map((p) => p.id + p.img).join("|");
  if (track.dataset.key === key) return;      // sin cambios: no se reinicia el movimiento
  track.dataset.key = key;
  track.style.setProperty("--peek-duration", `${Math.max(items.length, 6) * 6}s`);
  track.innerHTML = items.map((p) => one(p, false)).join("") + items.map((p) => one(p, true)).join("");  // dos veces: la fila no tiene fin
}

function initStrip() {
  const viewport = $("#strip");
  const toggle = $("#stripToggle");
  // En pantallas táctiles: la tira se para al tocarla y sigue unos segundos después
  let touchTimer;
  viewport.addEventListener("touchstart", () => {
    clearTimeout(touchTimer);
    viewport.classList.add("is-touching");
  }, { passive: true });
  viewport.addEventListener("touchend", () => {
    touchTimer = setTimeout(() => viewport.classList.remove("is-touching"), 4000);
  }, { passive: true });
  toggle.addEventListener("click", () => {
    const paused = viewport.classList.toggle("is-paused");
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.textContent = paused ? "▶ Continuar" : "❚❚ Pausa";
  });
}

// ---------- Detalle de producto ----------
let detailId = null;
let detailSide = "front";      // "front" = portada · "back" = foto del interior
let flipTimer;
const FLIP_SECONDS = 4;        // cada cuántos segundos cambia entre portada e interior
function setSide(side) {
  detailSide = side;
  const box = $("#productDetail");
  box.querySelectorAll(".pd-flip .photo").forEach((img) => img.classList.toggle("is-on", img.dataset.face === side));
  box.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.side === side)));
  const on = box.querySelector(".pd-flip .photo.is-on");
  if (on) box.querySelector(".pd-flip").href = on.getAttribute("src");
}
function startFlip() {
  clearInterval(flipTimer);
  if (!byId(detailId)?.img2) return;
  flipTimer = setInterval(() => {
    if (!$("#productDialog").open) return clearInterval(flipTimer);
    setSide(detailSide === "front" ? "back" : "front");
  }, FLIP_SECONDS * 1000);
}
// side: "front" (portada, lo normal) o "back" (al pulsar «Ver por dentro»: se empieza por el interior)
function openDetail(id, side = "front") {
  detailId = id;
  detailSide = side === "back" && byId(id)?.img2 ? "back" : "front";
  startFlip();
  renderDetail();
  $("#productDialog").showModal();
}
function renderDetail() {
  if (!detailId) return;
  const p = byId(detailId);
  $("#productDetail").innerHTML = `
    <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
    <header class="pd-head">
      <p class="card-meta">${escapeHTML(metaText(p))}</p>
      <h2 id="pdTitle">${escapeHTML(p.title)}</h2>
    </header>
    <div class="pd-left">
      ${p.img2 ? `
      <div class="side-switch" role="group" aria-label="Elegir foto">
        <button type="button" data-side="front" aria-pressed="${detailSide === "front"}">Portada</button>
        <button type="button" data-side="back" aria-pressed="${detailSide === "back"}">Por dentro</button>
      </div>
      <a class="pd-cover pd-flip" href="${attr(detailSide === "back" ? p.img2 : p.img)}" target="_blank" rel="noopener" title="Ver la foto en grande">
        <img class="photo ${detailSide === "front" ? "is-on" : ""}" data-face="front" src="${attr(p.img)}" alt="Portada de ${escapeHTML(p.title)}">
        <img class="photo ${detailSide === "back" ? "is-on" : ""}" data-face="back" src="${attr(p.img2)}" alt="Páginas del interior de ${escapeHTML(p.title)}">
        <span class="zoom-hint">🔍 Ver en grande</span>
      </a>` : `
      <a class="pd-cover" href="${attr(p.img)}" target="_blank" rel="noopener" title="Ver la foto en grande">${coverHTML(p)}<span class="zoom-hint">🔍 Ver en grande</span></a>`}
      <div class="buy-box pd-buy">
        <div class="card-price"><span class="price">${fmt(p.price)}</span>${stockHTML(p)}</div>
        ${buyControlsHTML(p, "btn-lg")}
        ${cart[p.id] ? `<button type="button" class="btn btn-buy-soft btn-block" data-open-cart>Ver carrito y finalizar compra →</button>` : ""}
      </div>
    </div>
    <div class="pd-info">
      <p>${escapeHTML(p.long)}${p.short && p.short !== p.long && !p.long.includes(p.short) ? ` ${escapeHTML(p.short)}` : ""}</p>
      ${p.video ? `<video class="pd-video" src="${attr(p.video)}" controls playsinline preload="metadata"></video>` : ""}
      <ul class="pd-specs">
        <li><strong>Formato:</strong> ${escapeHTML(formatoDe(p))}</li>
        ${p.codigo ? `<li><strong>Referencia:</strong> ${escapeHTML(p.codigo)}</li>` : ""}
        <li><strong>Reedición facsímil</strong></li>
      </ul>
    </div>`;
}

// Formato: medidas y si es vertical u horizontal.
// Si el producto no dice nada: 16 × 22 cm y la forma de su sección.
const MEDIDAS_POR_DEFECTO = "16 × 22 cm";
const orientacionDe = (p) => p.orientacion || (sectionOf(p)?.shape === "horizontal" ? "horizontal" : "vertical");
// siempre empieza por «aprox.»
const formatoDe = (p) => `aprox. ${String(p.medidas || MEDIDAS_POR_DEFECTO).replace(/^\s*aprox(\.|imadamente)?\s*/i, "")}, ${orientacionDe(p)}`;

// ---------- Carrito ----------
function shippingCost() {
  return SHIPPING_COST;
}

function renderCart() {
  const count = cartCount();
  const countEl = $("#cartCount");
  countEl.textContent = count;
  countEl.classList.toggle("is-empty", count === 0);
  $("#openCart").setAttribute("aria-label", `Abrir carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`);

  const content = $("#cartContent");
  const foot = $("#cartFoot");

  if (count === 0) {
    content.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon" aria-hidden="true">🛒</div>
        <p><strong>Tu carrito está vacío</strong></p>
        <p>Echa un vistazo a los tebeos y pulsa el botón «Comprar» en lo que te guste.</p>
        <button type="button" class="btn btn-primary" data-close data-goto="reediciones">Ver los tebeos</button>
      </div>`;
    foot.innerHTML = "";
    return;
  }

  content.innerHTML = `<ul class="cart-list">${Object.entries(cart).map(([id, q]) => {
    const p = byId(id);
    return `
      <li class="cart-item">
        <div class="cart-thumb">${coverHTML(p)}</div>
        <div class="cart-item-info">
          <p class="cart-item-title">${escapeHTML(p.title)}</p>
          <p class="cart-item-unit">${fmt(p.price)} / unidad</p>
          <div class="cart-item-row">
            <div class="stepper small" role="group" aria-label="Cantidad de ${escapeHTML(p.title)}">
              <button type="button" data-dec="${id}" aria-label="Quitar uno">−</button>
              <span class="stepper-value">${q}</span>
              <button type="button" data-inc="${id}" aria-label="Añadir uno" ${q >= p.stock ? "disabled" : ""}>+</button>
            </div>
            <button type="button" class="link-btn remove" data-remove="${id}">Eliminar</button>
          </div>
        </div>
        <p class="cart-item-total">${fmt(p.price * q)}</p>
      </li>`;
  }).join("")}</ul>`;

  const sub = subtotal();
  const ship = shippingCost();

  foot.innerHTML = `
    <p class="ship-note">🚚 <strong>Envío:</strong> gastos de envío ${fmt(ship)}, solo España peninsular. Otras opciones: consultar al teléfono <a href="tel:+34634560137">+34 634 560 137</a>.</p>
    <dl class="totals">
      <div><dt>Subtotal (${count} ${count === 1 ? "artículo" : "artículos"})</dt><dd>${fmt(sub)}</dd></div>
      <div><dt>Envío</dt><dd>${fmt(ship)}</dd></div>
      <div class="grand"><dt>Total</dt><dd>${fmt(sub + ship)}</dd></div>
    </dl>
    <p class="tax-note">IVA incluido · Al pagar aceptas las <a href="/condiciones" target="_blank" rel="noopener">condiciones de venta</a></p>
    <button type="button" class="btn btn-buy btn-lg btn-block" id="goCheckout">Finalizar compra →</button>
    <button type="button" class="btn btn-soft btn-block" data-close>Seguir comprando</button>`;
}

// ---------- Finalizar compra ----------
function openCheckout() {
  $("#cartDrawer").close();
  renderCheckoutForm();
  $("#checkoutDialog").showModal();
}

function orderSummaryHTML() {
  const sub = subtotal();
  const ship = shippingCost();
  return `
    <ul class="summary-list">
      ${Object.entries(cart).map(([id, q]) => `<li><span>${q} × ${escapeHTML(byId(id).title)}</span><span>${fmt(byId(id).price * q)}</span></li>`).join("")}
    </ul>
    <dl class="totals">
      <div><dt>Subtotal</dt><dd>${fmt(sub)}</dd></div>
      <div><dt>Envío</dt><dd>${fmt(ship)}</dd></div>
      <div class="grand"><dt>Total</dt><dd>${fmt(sub + ship)}</dd></div>
    </dl>`;
}

function renderCheckoutForm(errorMsg = "") {
  $("#checkoutBody").innerHTML = `
    <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
    <h2 id="coTitle">Finalizar compra</h2>
    <div class="checkout pay-step">
      <div class="checkout-main">
        <ol class="pay-steps">
          <li><span class="step-num small">1</span> <span>Pulsa el botón amarillo <strong>«Pagar de forma segura»</strong>.</span></li>
          <li><span class="step-num small">2</span> <span>Se abrirá la página de pago de <strong>Stripe</strong>, la que usan miles de tiendas. Allí pones tu <strong>dirección</strong> y tu <strong>tarjeta</strong>.</span></li>
          <li><span class="step-num small">3</span> <span>Al terminar, vuelves aquí y te llega un <strong>correo de confirmación</strong>.</span></li>
        </ol>
        <p class="pay-note">🎟️ ¿Tienes un <strong>cupón de descuento</strong>? Lo podrás escribir en la página de pago, donde pone «Añadir código promocional».</p>
        <p class="pay-note">🔒 Nosotros nunca vemos los datos de tu tarjeta. No hace falta crear una cuenta.</p>
      </div>
      <aside class="checkout-summary">
        <h3>Resumen del pedido</h3>
        <div id="coSummary">${orderSummaryHTML()}</div>
        <label class="cp-field" for="coCp">
          <span>Tu código postal</span>
          <input id="coCp" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="Ej.: 08001" value="${attr(localStorage.getItem("reed-cp") || "")}">
        </label>
        <p class="muted small-print cp-note">Solo enviamos a la España peninsular.<br>Otras opciones: consultar al teléfono <a href="tel:+34634560137">+34 634 560 137</a>.</p>
        <p class="form-error" id="formError" role="alert">${escapeHTML(errorMsg)}</p>
        <button type="button" class="btn btn-buy btn-lg btn-block" id="payBtn">🔒 Pagar de forma segura →</button>
        <button type="button" class="btn btn-soft btn-block" data-open-cart>← Volver al carrito</button>
      </aside>
    </div>`;
}

async function startPayment() {
  const btn = $("#payBtn");
  const err = $("#formError");
  err.textContent = "";
  const cp = ($("#coCp")?.value || "").trim();
  if (!/^\d{5}$/.test(cp)) {
    err.textContent = "Escribe tu código postal (5 números) para comprobar que podemos enviarte el pedido.";
    $("#coCp")?.focus();
    return;
  }
  if (!isPeninsular(cp)) {
    err.textContent = "Lo sentimos: de momento solo enviamos a la España peninsular (no a Baleares, Canarias, Ceuta ni Melilla).";
    return;
  }
  localStorage.setItem("reed-cp", cp);
  if (location.protocol === "file:") {
    err.textContent = "El pago solo funciona con la web publicada en internet.";
    return;
  }
  btn.disabled = true;
  btn.textContent = "Abriendo la página de pago…";
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: cart, cp })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(data.error || "No se ha podido abrir la página de pago. Inténtalo de nuevo.");
    location.href = data.url;
  } catch (e) {
    err.textContent = e.message;
    btn.disabled = false;
    btn.textContent = "🔒 Pagar de forma segura →";
  }
}

// ---------- Vuelta desde Stripe ----------
async function handlePaymentReturn() {
  const params = new URLSearchParams(location.search);
  const orderId = params.get("pedido");
  const cancelled = params.get("pago") === "cancelado";
  if (!orderId && !cancelled) return;
  history.replaceState(null, "", location.pathname + location.hash);

  if (cancelled) {
    toast("No se ha cobrado nada. Tu carrito sigue aquí.", true);
    return;
  }
  cart = {};
  saveCart();
  renderAll();
  let info = {};
  try {
    const res = await fetch(`/api/order?id=${encodeURIComponent(orderId)}`);
    if (res.ok) info = await res.json();
  } catch {}
  $("#checkoutBody").innerHTML = `
    <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
    <div class="confirm">
      <div class="confirm-icon" aria-hidden="true">✓</div>
      <h2 id="coTitle">¡Gracias${info.name ? ", " + escapeHTML(info.name) : ""}!</h2>
      <p>Hemos recibido tu pedido${info.numero ? ` <strong>nº ${info.numero}</strong>` : ""}${info.total ? ` por <strong>${fmt(info.total)}</strong>` : ""}.</p>
      <p>${info.email ? `Te llegará la confirmación y la factura a <strong>${escapeHTML(info.email)}</strong>.` : "Te llegará un correo con la confirmación y la factura."}</p>
      ${info.factura?.url ? `<p><a class="btn btn-soft" href="${escapeHTML(info.factura.url)}" target="_blank" rel="noopener">🧾 Ver mi factura</a></p>` : ""}
      <p class="muted">Lo preparamos con mucho cariño y te lo enviamos lo antes posible.</p>
      <button type="button" class="btn btn-primary btn-lg" data-close>Volver a la tienda</button>
    </div>`;
  $("#checkoutDialog").showModal();
}

// ---------- Avisos ----------
let toastTimer;
function toast(msg, withCartLink = false) {
  const t = $("#toast");
  t.innerHTML = `<span>${escapeHTML(msg)}</span>${withCartLink ? `<button type="button" class="toast-btn" data-open-cart>Ver carrito</button>` : ""}`;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3500);
}
function bumpCart() {
  const b = $("#openCart");
  b.classList.remove("bump");
  void b.offsetWidth;
  b.classList.add("bump");
}

// ---------- Render general ----------
// Textos sueltos (portada, contacto…) y menú de arriba, según lo guardado
function renderTexts() {
  document.querySelectorAll("[data-text]").forEach((el) => {
    const v = TEXTS[el.dataset.text];
    if (typeof v !== "string") return;
    let html = escapeHTML(v).replace(/\n/g, "<br>");
    // en el contacto, el correo y el teléfono se pueden pulsar
    // titular de la portada: la primera línea va encima, más pequeña, en el hueco de arriba
    if (el.dataset.text === "heroTitle" && v.includes("\n")) {
      const [primera, ...resto] = v.split("\n");
      html = `<span class="hero-kicker">${escapeHTML(primera)}</span>${escapeHTML(resto.join("\n")).replace(/\n/g, "<br>")}`;
    }
    if (el.dataset.text === "contact") html = html
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, (m) => `<a href="mailto:${m}">${m}</a>`)
      .replace(/\+?\d[\d\s-]{7,}\d/g, (m) => `<a href="tel:${m.replace(/[^\d+]/g, "")}">${m}</a>`);
    el.innerHTML = html;
  });
}
function renderNav() {
  // en el menú, solo las secciones que ya tienen tebeos (las vacías salen en los cuadrados como «Próximamente»)
  const conTebeos = categoryList().filter((c) => PRODUCTS.some((p) => c.sections.includes(p.section)));
  $("#mainNav").innerHTML = conTebeos.map((c) => `<a href="#${attr(c.target)}">${escapeHTML(c.menu)}</a>`).join("")
    + `<a href="#como-comprar">Cómo comprar</a>`;
}

function renderAll() {
  renderTexts();
  renderNav();
  renderCategories();
  renderStrip();
  renderCatalog();
  renderPeek();
  renderCart();
  if ($("#productDialog").open) renderDetail();
}

// ---------- Eventos ----------
document.addEventListener("click", (e) => {
  const el = e.target.closest("button, a");
  if (!el) return;
  const d = el.dataset;

  if (d.add) return setQty(d.add, 1);
  if (d.inc) return setQty(d.inc, (cart[d.inc] || 0) + 1);
  if (d.dec) return setQty(d.dec, (cart[d.dec] || 0) - 1);
  if (d.remove) return setQty(d.remove, 0);
  // «Ver en grande»: se abre la foto que se está viendo, quieta, en la misma página
  if (el.classList.contains("pd-cover")) {
    e.preventDefault();
    const fotos = [...el.querySelectorAll("img")];
    if (!fotos.length) return;
    clearInterval(flipTimer);                      // mientras se mira en grande, no cambia sola
    zoomFotos = fotos.map((img) => ({ src: img.currentSrc || img.src, alt: img.alt }));
    zoomIndex = Math.max(0, fotos.findIndex((img) => img.classList.contains("is-on")));
    showZoom();
    $("#zoomDialog").showModal();
    return;
  }
  if (el.id === "zoomExit") return $("#zoomDialog").close();
  if (d.detail) { e.stopPropagation(); return openDetail(d.detail, e.target.closest(".two-photos") ? "back" : "front"); }
  if (d.side) { setSide(d.side); return startFlip(); }   // al pulsar, el cambio automático vuelve a empezar

  if (el.id === "openCart" || "openCart" in d) {
    document.querySelectorAll("dialog[open]").forEach((dlg) => dlg.close());
    $("#cartDrawer").showModal();
    $("#toast").classList.remove("show");
    return;
  }
  if (el.id === "goCheckout") return openCheckout();
  if (el.id === "payBtn") return startPayment();

  if ("close" in d) {
    el.closest("dialog")?.close();
    if (d.goto) document.getElementById(d.goto)?.scrollIntoView({ behavior: "smooth" });
  }
});

document.querySelectorAll("dialog:not(#zoomDialog)").forEach((dlg) => {
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});
$("#productDialog").addEventListener("close", () => { detailId = null; });
// Foto en grande: un clic en cualquier sitio pasa a la siguiente foto
// (portada → interior → portada…). El botón «Salir» la cierra.
let zoomFotos = [], zoomIndex = 0;
function showZoom() {
  const f = zoomFotos[zoomIndex];
  $("#zoomImg").src = f.src; $("#zoomImg").alt = f.alt;
  $("#zoomCount").textContent = zoomFotos.length > 1 ? `Foto ${zoomIndex + 1} de ${zoomFotos.length} · pulsa para ver la otra` : "";
  $("#zoomCount").hidden = zoomFotos.length < 2;
}
$("#zoomDialog").addEventListener("click", (e) => {
  if (e.target.closest("#zoomExit")) return;
  if (zoomFotos.length < 2) return;
  zoomIndex = (zoomIndex + 1) % zoomFotos.length;
  showZoom();
});
$("#zoomDialog").addEventListener("close", () => { if ($("#productDialog").open) startFlip(); });
window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) { cart = loadCart(); renderAll(); } });

// Menú en pantallas pequeñas: se abre y se cierra con el botón «Menú»
const menuButton = $("#menuButton");
const mainNav = $("#mainNav");
function setMenu(open) {
  mainNav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () => setMenu(!mainNav.classList.contains("is-open")));
mainNav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// ---------- Arranque: carga el catálogo guardado (si la web está en Cloudflare) ----------
async function loadCatalog() {
  if (location.protocol === "file:") return;
  try {
    const res = await fetch("/api/catalog", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.sections) && Array.isArray(data.products)) {
      SECTIONS = data.sections;
      (data.groups || []).forEach((g) => Object.assign(GROUPS.find((x) => x.id === g.id) || {}, g));
      Object.assign(TEXTS, data.texts || {});
      PRODUCTS = data.products.map((p) => ({ price: 5, stock: 1, ...p }));
      cart = loadCart();
    }
  } catch { /* sin conexión con el servidor: se usan los datos de partida */ }
}

initStrip();
renderAll();
loadCatalog().then(() => { renderAll(); handlePaymentReturn(); });
