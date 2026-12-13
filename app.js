/* =========================================================
   reediciones.com · Tienda de tebeos clásicos
   Todo funciona en el navegador. El carrito se guarda en
   localStorage para que no se pierda al recargar la página.
   ========================================================= */

// ---------- Grandes bloques de la página ----------
const GROUPS = [
  { id: "reediciones", eyebrow: "Catálogo", title: "Reediciones",
    desc: "Copias nuevas y fieles de los tebeos originales. Pulsa «Comprar» en los que quieras." },
  { id: "originales", eyebrow: "Para coleccionistas", title: "Cómics originales",
    desc: "Ejemplares auténticos de la época, no reediciones." },
  { id: "extra", eyebrow: "Más cosas", title: "Láminas y más",
    desc: "Láminas, ilustraciones y otros artículos." }
];

// ---------- Secciones (en el orden en que aparecen en la página) ----------
// Estos son los datos de partida. Cuando la web está en Cloudflare, el catálogo
// se carga del modo edición y estos datos solo se usan si aún no hay nada guardado.
// group: "reediciones", "originales" o "extra" · shape: forma de las portadas
let SECTIONS = [
  { id: "almanaques", group: "reediciones", title: "Almanaques", shape: "vertical",
    desc: "Los números especiales de cada año, con sus portadas a todo color." },
  { id: "colecciones", group: "reediciones", title: "Colecciones", shape: "horizontal",
    desc: "Series de cuadernos de aventuras para leer de principio a fin." },
  { id: "historias", group: "reediciones", title: "Historias independientes", shape: "vertical",
    desc: "Aventuras completas en un solo cuaderno." },
  { id: "chito", group: "originales", title: "Chito", shape: "vertical",
    desc: "Ejemplares originales de Chito." },
  { id: "otros", group: "originales", title: "Otros", shape: "vertical",
    desc: "Otros tebeos originales de la época." }
];

// ---------- Catálogo (edita aquí productos, precios y stock) ----------
let PRODUCTS = [
  // COLECCIONES
  { id: "aguila-negra-1", section: "colecciones", series: "Águila Negra", title: "Águila Negra · El caserón siniestro", img: "img/aguila-negra-caseron-siniestro.jpg",
    short: "«El justiciero». Cuaderno nº 1 de la serie, con portada de Ripoll.",
    long: "Reedición facsímil del cuaderno nº 1 de Águila Negra, el justiciero: «El caserón siniestro». «La posesión de aquel secreto entrañaba la muerte… pero Águila Negra velaba». Portada firmada por Ripoll." },
  { id: "aguila-negra-reina", section: "colecciones", series: "Águila Negra", title: "Águila Negra · La reina de los muertos", img: "img/aguila-negra-reina-muertos.jpg",
    short: "Águila Negra se enfrenta a la misteriosa reina de los muertos.",
    long: "Reedición facsímil del cuaderno «La reina de los muertos», de la serie Águila Negra, el justiciero. Portada a todo color firmada por Ripoll." },
  { id: "mosqueteros-1", section: "colecciones", series: "Los Tres Mosqueteros", title: "Los Tres Mosqueteros · Primera parte", img: "img/tres-mosqueteros-1.jpg",
    short: "Versión gráfica de la novela de Alejandro Dumas, en cuatro partes.",
    long: "Reedición facsímil de la primera parte de Los Tres Mosqueteros, versión gráfica en cuatro partes según la obra de Alejandro Dumas. Portada firmada por Tomás Porto." },
  { id: "mosqueteros-4", section: "colecciones", series: "Los Tres Mosqueteros", title: "Los Tres Mosqueteros · Cuarta parte", img: "img/tres-mosqueteros-4.jpg",
    short: "La cuarta y última parte de la aventura de Dumas.",
    long: "Reedición facsímil de la cuarta parte de Los Tres Mosqueteros, versión gráfica en cuatro partes según la obra de Alejandro Dumas. Portada firmada por Tomás Porto." },
  { id: "doctor-satan-1", section: "colecciones", series: "El misterioso Doctor Satán", title: "El misterioso Doctor Satán · Primera jornada", img: "img/doctor-satan-1.jpg",
    short: "Primera jornada: «El enmascarado».",
    long: "Reedición facsímil de la primera jornada de El misterioso Doctor Satán: «El enmascarado». Misterio, trenes, aviones y un villano con la cara tapada." },
  { id: "doctor-satan-2", section: "colecciones", series: "El misterioso Doctor Satán", title: "El misterioso Doctor Satán · Segunda jornada", img: "img/doctor-satan-2.jpg",
    short: "Segunda jornada: «La muerte acecha».",
    long: "Reedición facsímil de la segunda jornada de El misterioso Doctor Satán: «La muerte acecha». Continúa la intriga del enmascarado." },
  // ALMANAQUES
  { id: "alm-hombre-piedra-1953", section: "almanaques", year: 1953, title: "Almanaque de El Hombre de Piedra 1953", img: "img/almanaque-hombre-de-piedra-1953.jpg",
    short: "Aventuras en la selva con El Hombre de Piedra.",
    long: "Reedición facsímil del almanaque de 1953 de El Hombre de Piedra, con su espectacular portada selvática a todo color." },
  { id: "alm-safari-1954", section: "almanaques", year: 1954, title: "Almanaque Safari 1954", img: "img/almanaque-safari-1954.jpg",
    short: "Tigres, serpientes y aventuras en la jungla.",
    long: "Reedición facsímil del almanaque Safari de 1954. Portada firmada por Aguilar." },
  { id: "alm-luchador-1955", section: "almanaques", year: 1955, title: "Almanaque El Pequeño Luchador 1955", img: "img/almanaque-pequeno-luchador-1955.jpg",
    short: "El almanaque de 1955 del Pequeño Luchador, en el Oeste.",
    long: "Reedición facsímil del almanaque de 1955 de El Pequeño Luchador, con aventuras del Oeste." },
  { id: "alm-chispita-1957", section: "almanaques", year: 1957, title: "Almanaque Chispita 1957", img: "img/almanaque-chispita-1957.jpg",
    short: "Chispita cabalga de nuevo en este almanaque de 1957.",
    long: "Reedición facsímil del Almanaque Chispita de 1957, con su portada de aventuras a caballo." },
  { id: "alm-pequeno-heroe-1958", section: "almanaques", year: 1958, title: "Almanaque El Pequeño Héroe 1958", img: "img/almanaque-pequeno-heroe-1958.jpg",
    short: "El almanaque de 1958 de El Pequeño Héroe.",
    long: "Reedición facsímil del almanaque de 1958 de El Pequeño Héroe, con su caballo blanco en la portada." },
  { id: "alm-duque-negro-1959", section: "almanaques", year: 1959, title: "Almanaque El Duque Negro 1959", img: "img/almanaque-duque-negro-1959.jpg",
    short: "Espadas y aventuras medievales con El Duque Negro.",
    long: "Reedición facsímil del almanaque de 1959 de El Duque Negro, con aventuras de capa y espada." },
  { id: "alm-pantera-negra-1960", section: "almanaques", year: 1960, title: "Almanaque Pantera Negra 1960", img: "img/almanaque-pantera-negra-1960.jpg",
    short: "Pantera Negra y sus aventuras en la selva.",
    long: "Reedición facsímil del almanaque de 1960 de Pantera Negra." }
].map((p) => ({ price: 5, stock: 10, ...p }));

// ---------- Tira de portadas que van pasando ----------
// Pasan todos los productos con foto, los más nuevos primero.
const STRIP = { secondsPerCover: 4 };

const FREE_SHIPPING_FROM = 40;
const SHIPPING = { estandar: { label: "Estándar (24/48 h)", price: 3.95 }, urgente: { label: "Urgente (24 h)", price: 6.95 } };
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
  if (p.stock === 0) return `<span class="stock out">Agotado</span>`;
  if (p.stock <= 3) return `<span class="stock low">¡Solo quedan ${p.stock}!</span>`;
  return `<span class="stock ok">En stock</span>`;
}

// ---------- Catálogo por secciones ----------
function cardHTML(p) {
  return `
    <article class="card">
      <div class="admin-only admin-card-tools">
        <button type="button" class="btn btn-admin" data-edit-product="${attr(p.id)}">✏️ Editar</button>
        <button type="button" class="btn btn-admin danger" data-delete-product="${attr(p.id)}">🗑 Borrar</button>
      </div>
      <button type="button" class="card-cover" data-detail="${attr(p.id)}" aria-label="Ver detalles de ${escapeHTML(p.title)}">
        ${coverHTML(p)}
        ${p.video ? '<span class="video-badge">▶ Con vídeo</span>' : ""}
      </button>
      <div class="buy-box">
        <div class="card-price"><span class="price">${fmt(p.price)}</span>${stockHTML(p)}</div>
        <div class="card-actions">${buyControlsHTML(p)}</div>
      </div>
      <div class="card-body">
        <p class="card-meta">${escapeHTML(metaText(p))}</p>
        <h4 class="card-title"><button type="button" class="link-btn" data-detail="${attr(p.id)}">${escapeHTML(p.title)}</button></h4>
        <p class="card-desc">${escapeHTML(p.short)}</p>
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
                <button type="button" class="btn btn-admin add" data-add-product="${attr(s.id)}">＋ Añadir aquí</button>
                <button type="button" class="btn btn-admin" data-edit-section="${attr(s.id)}">✏️ Sección</button>
                ${items.length ? "" : `<button type="button" class="btn btn-admin danger" data-delete-section="${attr(s.id)}">🗑 Borrar sección</button>`}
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
  // una tarjeta por sección; las de «Cómics originales» se juntan en una sola
  const list = [];
  SECTIONS.forEach((s) => {
    if (s.group === "originales") {
      let c = list.find((x) => x.target === "originales");
      if (!c) list.push(c = { title: "Cómics originales", target: "originales", sections: [] });
      c.sections.push(s.id);
    } else list.push({ title: s.title, target: s.id, sections: [s.id] });
  });
  return list;
}
function renderCategories() {
  // frase de precio de arriba: «Todos a 5 €» o «Desde 4 €», según los precios reales
  const all = [...new Set(PRODUCTS.map((p) => p.price))];
  const money = (n) => `${String(n).replace(".", ",")}&nbsp;€`;
  $("#heroPrice").innerHTML = all.length === 1 ? `Todos a ${money(all[0])}.` : all.length ? `Desde ${money(Math.min(...all))}.` : "";
  $("#categories").innerHTML = categoryList().map((c, i) => {
    const items = PRODUCTS.filter((p) => c.sections.includes(p.section));
    const covers = items.filter((p) => p.img).slice(0, 3).map((p) => `<img src="${attr(p.img)}" alt="">`).join("");
    const prices = [...new Set(items.map((p) => p.price))];
    const priceText = prices.length === 1 ? `${String(prices[0]).replace(".", ",")}&nbsp;€` : prices.length ? `desde ${String(Math.min(...prices)).replace(".", ",")}&nbsp;€` : "";
    return `
      <a class="category cat-${COLORS[i % COLORS.length]}${items.length ? "" : " is-empty"}" href="#${attr(c.target)}">
        <span class="category-covers" aria-hidden="true">${covers || "<span></span><span></span><span></span>"}</span>
        <span class="category-title">${escapeHTML(c.title)}</span>
        <span class="category-info">${items.length
          ? `${items.length} ${items.length === 1 ? "artículo" : "artículos"} · ${priceText} <span class="arrow" aria-hidden="true">→</span>`
          : "Próximamente"}</span>
      </a>`;
  }).join("");
}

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
function openDetail(id) {
  detailId = id;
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
      <a class="pd-cover" href="${p.img}" target="_blank" rel="noopener" title="Ver la foto en grande">${coverHTML(p)}<span class="zoom-hint">🔍 Ver en grande</span></a>
      <div class="buy-box pd-buy">
        <div class="card-price"><span class="price">${fmt(p.price)}</span>${stockHTML(p)}</div>
        ${buyControlsHTML(p, "btn-lg")}
        ${cart[p.id] ? `<button type="button" class="btn btn-buy-soft btn-block" data-open-cart>Ver carrito y finalizar compra →</button>` : ""}
      </div>
    </div>
    <div class="pd-info">
      <p>${escapeHTML(p.long)}</p>
      ${p.video ? `<video class="pd-video" src="${attr(p.video)}" controls playsinline preload="metadata"></video>` : ""}
      <ul class="pd-specs">
        <li><strong>Formato:</strong> ${({ originales: "Ejemplar original", reediciones: "Reedición facsímil" })[sectionOf(p)?.group] || escapeHTML(sectionOf(p)?.title || "")}</li>
        <li><strong>Envío:</strong> 24/48 h · gratis desde ${fmt(FREE_SHIPPING_FROM)}</li>
      </ul>
    </div>`;
}

// ---------- Carrito ----------
function shippingCost(method = "estandar") {
  if (subtotal() >= FREE_SHIPPING_FROM && method === "estandar") return 0;
  return SHIPPING[method].price;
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
        <p>Echa un vistazo a los tebeos y pulsa «Añadir al carrito» en lo que te guste.</p>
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
  const missing = Math.max(0, FREE_SHIPPING_FROM - sub);
  const progress = Math.min(100, (sub / FREE_SHIPPING_FROM) * 100);
  const ship = shippingCost();

  foot.innerHTML = `
    <div class="ship-progress">
      <p>${missing > 0
        ? `Te faltan <strong>${fmt(missing)}</strong> para el <strong>envío gratis</strong>`
        : `🎉 ¡Tienes <strong>envío gratis</strong>!`}</p>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}" aria-label="Progreso hacia el envío gratis"><span style="width:${progress}%"></span></div>
    </div>
    <dl class="totals">
      <div><dt>Subtotal (${count} ${count === 1 ? "artículo" : "artículos"})</dt><dd>${fmt(sub)}</dd></div>
      <div><dt>Envío estándar</dt><dd>${ship === 0 ? "Gratis" : fmt(ship)}</dd></div>
      <div class="grand"><dt>Total</dt><dd>${fmt(sub + ship)}</dd></div>
    </dl>
    <p class="tax-note">IVA incluido</p>
    <button type="button" class="btn btn-buy btn-lg btn-block" id="goCheckout">Finalizar compra →</button>
    <button type="button" class="btn btn-soft btn-block" data-close>Seguir comprando</button>`;
}

// ---------- Finalizar compra ----------
function openCheckout() {
  $("#cartDrawer").close();
  renderCheckoutForm();
  $("#checkoutDialog").showModal();
}

function orderSummaryHTML(method) {
  const sub = subtotal();
  const ship = shippingCost(method);
  return `
    <ul class="summary-list">
      ${Object.entries(cart).map(([id, q]) => `<li><span>${q} × ${escapeHTML(byId(id).title)}</span><span>${fmt(byId(id).price * q)}</span></li>`).join("")}
    </ul>
    <dl class="totals">
      <div><dt>Subtotal</dt><dd>${fmt(sub)}</dd></div>
      <div><dt>Envío</dt><dd>${ship === 0 ? "Gratis" : fmt(ship)}</dd></div>
      <div class="grand"><dt>Total</dt><dd>${fmt(sub + ship)}</dd></div>
    </dl>`;
}

function renderCheckoutForm() {
  $("#checkoutBody").innerHTML = `
    <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
    <h2 id="coTitle">Finalizar compra</h2>
    <p class="muted">Solo necesitamos tus datos de envío. No hace falta crear una cuenta.</p>
    <form id="checkoutForm" class="checkout" novalidate>
      <div class="checkout-main">
        <fieldset>
          <legend><span class="step-num small">1</span> ¿A dónde lo enviamos?</legend>
          <div class="field"><label for="f-name">Nombre y apellidos</label><input id="f-name" name="name" autocomplete="name" required></div>
          <div class="field-row">
            <div class="field"><label for="f-email">Correo electrónico</label><input id="f-email" name="email" type="email" autocomplete="email" required><small>Te enviaremos aquí la confirmación.</small></div>
            <div class="field"><label for="f-phone">Teléfono</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required pattern="[0-9 +]{9,15}"><small>Solo para el repartidor.</small></div>
          </div>
          <div class="field"><label for="f-address">Dirección</label><input id="f-address" name="address" autocomplete="street-address" placeholder="Calle, número, piso" required></div>
          <div class="field-row">
            <div class="field"><label for="f-zip">Código postal</label><input id="f-zip" name="zip" autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" required></div>
            <div class="field"><label for="f-city">Población</label><input id="f-city" name="city" autocomplete="address-level2" required></div>
          </div>
          <div class="field"><label for="f-notes">Notas (opcional)</label><textarea id="f-notes" name="notes" rows="2" placeholder="Por ejemplo: «Es para regalo»"></textarea></div>
        </fieldset>

        <fieldset>
          <legend><span class="step-num small">2</span> Tipo de envío</legend>
          <div class="options">
            ${Object.entries(SHIPPING).map(([key, s], i) => `
              <label class="option"><input type="radio" name="shipping" value="${key}" ${i === 0 ? "checked" : ""}>
                <span><strong>${s.label}</strong><em>${key === "estandar" && subtotal() >= FREE_SHIPPING_FROM ? "Gratis" : fmt(s.price)}</em></span></label>`).join("")}
          </div>
        </fieldset>

        <fieldset>
          <legend><span class="step-num small">3</span> ¿Cómo quieres pagar?</legend>
          <div class="options">
            <label class="option"><input type="radio" name="payment" value="tarjeta" checked><span><strong>Tarjeta</strong><em>Visa, Mastercard</em></span></label>
            <label class="option"><input type="radio" name="payment" value="bizum"><span><strong>Bizum</strong><em>Con tu móvil</em></span></label>
            <label class="option"><input type="radio" name="payment" value="transferencia"><span><strong>Transferencia</strong><em>Te enviamos los datos</em></span></label>
          </div>
        </fieldset>
      </div>

      <aside class="checkout-summary">
        <h3>Resumen del pedido</h3>
        <div id="coSummary">${orderSummaryHTML("estandar")}</div>
        <label class="check"><input type="checkbox" name="terms" required> Acepto las <a href="#" target="_blank">condiciones de compra</a></label>
        <p class="form-error" id="formError" role="alert"></p>
        <button type="submit" class="btn btn-buy btn-lg btn-block">✓ Confirmar pedido</button>
        <p class="demo-note">Tienda de demostración: no se realiza ningún cargo.</p>
      </aside>
    </form>`;

  const form = $("#checkoutForm");
  form.addEventListener("change", (e) => {
    if (e.target.name === "shipping") $("#coSummary").innerHTML = orderSummaryHTML(e.target.value);
    if (e.target.matches("input, textarea")) e.target.closest(".field")?.classList.remove("invalid");
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.querySelectorAll(".field").forEach((f) => f.classList.remove("invalid"));
    const invalid = [...form.elements].filter((el) => el.willValidate && !el.checkValidity());
    if (invalid.length) {
      invalid.forEach((el) => el.closest(".field")?.classList.add("invalid"));
      $("#formError").textContent = invalid.length === 1 && invalid[0].name === "terms"
        ? "Marca la casilla de las condiciones de compra para continuar."
        : "Revisa los campos marcados en rojo.";
      invalid[0].focus();
      return;
    }
    renderConfirmation(Object.fromEntries(new FormData(form)));
  });
}

function renderConfirmation(data) {
  const total = subtotal() + shippingCost(data.shipping);
  const orderNo = "RE-" + Date.now().toString().slice(-6);
  const payText = {
    tarjeta: "En una tienda real, ahora pasarías a la pasarela de pago segura del banco.",
    bizum: "En una tienda real, recibirías una notificación de Bizum en tu móvil.",
    transferencia: "Te enviaremos por correo los datos bancarios para hacer la transferencia."
  }[data.payment];

  $("#checkoutBody").innerHTML = `
    <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
    <div class="confirm">
      <div class="confirm-icon" aria-hidden="true">✓</div>
      <h2 id="coTitle">¡Gracias, ${escapeHTML(data.name.split(" ")[0])}!</h2>
      <p>Hemos recibido tu pedido <strong>${orderNo}</strong> por <strong>${fmt(total)}</strong>.</p>
      <p>Te enviaremos la confirmación a <strong>${escapeHTML(data.email)}</strong> y lo mandaremos a:<br>${escapeHTML(data.address)}, ${escapeHTML(data.zip)} ${escapeHTML(data.city)}.</p>
      <p class="muted">${payText}</p>
      <button type="button" class="btn btn-primary btn-lg" data-close>Volver a la tienda</button>
    </div>`;
  cart = {};
  saveCart();
  renderAll();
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
function renderAll() {
  renderCategories();
  renderStrip();
  renderCatalog();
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
  if (d.detail) { e.stopPropagation(); return openDetail(d.detail); }

  if (el.id === "openCart" || "openCart" in d) {
    document.querySelectorAll("dialog[open]").forEach((dlg) => dlg.close());
    $("#cartDrawer").showModal();
    $("#toast").classList.remove("show");
    return;
  }
  if (el.id === "goCheckout") return openCheckout();

  if ("close" in d) {
    el.closest("dialog")?.close();
    if (d.goto) document.getElementById(d.goto)?.scrollIntoView({ behavior: "smooth" });
  }
});

document.querySelectorAll("dialog").forEach((dlg) => {
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});
$("#productDialog").addEventListener("close", () => { detailId = null; });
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
      PRODUCTS = data.products.map((p) => ({ price: 5, stock: 1, ...p }));
      cart = loadCart();
    }
  } catch { /* sin conexión con el servidor: se usan los datos de partida */ }
}

initStrip();
renderAll();
loadCatalog().then(renderAll);
