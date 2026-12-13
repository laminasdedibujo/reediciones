/* =========================================================
   El Kiosco de Antaño · Tienda de reediciones de TBO
   Todo funciona en el navegador. El carrito se guarda en
   localStorage para que no se pierda al recargar la página.
   ========================================================= */

// ---------- Catálogo (edita aquí productos, precios y stock) ----------
const PRODUCTS = [
  // type: "almanaque" (vertical) o "cuaderno" (cuaderno de aventuras apaisado)
  { id: "aguila-negra-1", title: "Águila Negra · El caserón siniestro", type: "cuaderno", img: "img/aguila-negra-caseron-siniestro.jpg",
    short: "«El justiciero». Cuaderno nº 1 de la serie, con portada de Ripoll.",
    long: "Reedición facsímil del cuaderno nº 1 de Águila Negra, el justiciero: «El caserón siniestro». «La posesión de aquel secreto entrañaba la muerte… pero Águila Negra velaba». Portada firmada por Ripoll." },
  { id: "aguila-negra-reina", title: "Águila Negra · La reina de los muertos", type: "cuaderno", img: "img/aguila-negra-reina-muertos.jpg",
    short: "Águila Negra se enfrenta a la misteriosa reina de los muertos.",
    long: "Reedición facsímil del cuaderno «La reina de los muertos», de la serie Águila Negra, el justiciero. Portada a todo color firmada por Ripoll." },
  { id: "mosqueteros-1", title: "Los Tres Mosqueteros · Primera parte", type: "cuaderno", img: "img/tres-mosqueteros-1.jpg",
    short: "Versión gráfica de la novela de Alejandro Dumas, en cuatro partes.",
    long: "Reedición facsímil de la primera parte de Los Tres Mosqueteros, versión gráfica en cuatro partes según la obra de Alejandro Dumas. Portada firmada por Tomás Porto." },
  { id: "mosqueteros-4", title: "Los Tres Mosqueteros · Cuarta parte", type: "cuaderno", img: "img/tres-mosqueteros-4.jpg",
    short: "La cuarta y última parte de la aventura de Dumas.",
    long: "Reedición facsímil de la cuarta parte de Los Tres Mosqueteros, versión gráfica en cuatro partes según la obra de Alejandro Dumas. Portada firmada por Tomás Porto." },
  { id: "doctor-satan-1", title: "El misterioso Doctor Satán · Primera jornada", type: "cuaderno", img: "img/doctor-satan-1.jpg",
    short: "Primera jornada: «El enmascarado».",
    long: "Reedición facsímil de la primera jornada de El misterioso Doctor Satán: «El enmascarado». Misterio, trenes, aviones y un villano con la cara tapada." },
  { id: "doctor-satan-2", title: "El misterioso Doctor Satán · Segunda jornada", type: "cuaderno", img: "img/doctor-satan-2.jpg",
    short: "Segunda jornada: «La muerte acecha».",
    long: "Reedición facsímil de la segunda jornada de El misterioso Doctor Satán: «La muerte acecha». Continúa la intriga del enmascarado." },
  { id: "alm-hombre-piedra-1953", title: "Almanaque de El Hombre de Piedra 1953", year: 1953, type: "almanaque", img: "img/almanaque-hombre-de-piedra-1953.jpg",
    short: "Aventuras en la selva con El Hombre de Piedra.",
    long: "Reedición facsímil del almanaque de 1953 de El Hombre de Piedra, con su espectacular portada selvática a todo color." },
  { id: "alm-safari-1954", title: "Almanaque Safari 1954", year: 1954, type: "almanaque", img: "img/almanaque-safari-1954.jpg",
    short: "Tigres, serpientes y aventuras en la jungla.",
    long: "Reedición facsímil del almanaque Safari de 1954. Portada firmada por Aguilar." },
  { id: "alm-luchador-1955", title: "Almanaque El Pequeño Luchador 1955", year: 1955, type: "almanaque", img: "img/almanaque-pequeno-luchador-1955.jpg",
    short: "El almanaque de 1955 del Pequeño Luchador, en el Oeste.",
    long: "Reedición facsímil del almanaque de 1955 de El Pequeño Luchador, con aventuras del Oeste." },
  { id: "alm-chispita-1957", title: "Almanaque Chispita 1957", year: 1957, type: "almanaque", img: "img/almanaque-chispita-1957.jpg",
    short: "Chispita cabalga de nuevo en este almanaque de 1957.",
    long: "Reedición facsímil del Almanaque Chispita de 1957, con su portada de aventuras a caballo." },
  { id: "alm-pequeno-heroe-1958", title: "Almanaque El Pequeño Héroe 1958", year: 1958, type: "almanaque", img: "img/almanaque-pequeno-heroe-1958.jpg",
    short: "El almanaque de 1958 de El Pequeño Héroe.",
    long: "Reedición facsímil del almanaque de 1958 de El Pequeño Héroe, con su caballo blanco en la portada." },
  { id: "alm-duque-negro-1959", title: "Almanaque El Duque Negro 1959", year: 1959, type: "almanaque", img: "img/almanaque-duque-negro-1959.jpg",
    short: "Espadas y aventuras medievales con El Duque Negro.",
    long: "Reedición facsímil del almanaque de 1959 de El Duque Negro, con aventuras de capa y espada." },
  { id: "alm-pantera-negra-1960", title: "Almanaque Pantera Negra 1960", year: 1960, type: "almanaque", img: "img/almanaque-pantera-negra-1960.jpg",
    short: "Pantera Negra y sus aventuras en la selva.",
    long: "Reedición facsímil del almanaque de 1960 de Pantera Negra." }
].map((p, i) => ({ price: 5, stock: 10, featured: i, ...p }));

const FREE_SHIPPING_FROM = 40;
const SHIPPING = { estandar: { label: "Estándar (24/48 h)", price: 3.95 }, urgente: { label: "Urgente (24 h)", price: 6.95 } };
const STORAGE_KEY = "kiosco-carrito";

// ---------- Utilidades ----------
const $ = (sel, root = document) => root.querySelector(sel);
const money = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const fmt = (n) => money.format(n);
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- Estado ----------
let cart = loadCart();         // { idProducto: cantidad }
let filter = "todos";
let query = "";
let sortBy = "destacados";

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    // Limpia productos que ya no existan o cantidades fuera de stock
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

function setQty(id, qty, { announce = true } = {}) {
  const p = byId(id);
  const prev = cart[id] || 0;
  qty = Math.max(0, Math.min(qty, p.stock));
  if (qty === 0) delete cart[id]; else cart[id] = qty;
  saveCart();
  renderAll();
  if (!announce) return;
  if (qty > prev && prev === 0) toast(`«${p.title}» añadido al carrito`, true);
  else if (qty > prev && qty === p.stock) toast(`Has añadido todas las unidades disponibles (${p.stock})`);
  else if (qty === 0 && prev > 0) toast(`«${p.title}» eliminado del carrito`);
  if (qty > prev) bumpCart();
}

// ---------- Portadas ilustradas (CSS, sin imágenes) ----------
function coverHTML(p, extraClass = "") {
  return `<img class="photo ${extraClass}" src="${p.img}" alt="Portada de ${escapeHTML(p.title)}" loading="lazy">`;
}
const metaText = (p) => p.type === "almanaque" ? `Almanaque · ${p.year}` : "Cuaderno de aventuras";

// ---------- Catálogo ----------
function visibleProducts() {
  const q = query.trim().toLowerCase();
  let list = PRODUCTS.filter((p) => filter === "todos" || p.type === filter);
  if (q) list = list.filter((p) => `${p.title} ${p.year || ""} ${p.short} ${p.long}`.toLowerCase().includes(q));
  const sorters = {
    destacados: (a, b) => a.featured - b.featured,
    "precio-asc": (a, b) => a.price - b.price,
    "precio-desc": (a, b) => b.price - a.price,
    anio: (a, b) => (a.year || 0) - (b.year || 0)
  };
  return list.sort(sorters[sortBy]);
}

function buyControlsHTML(p, size = "") {
  const q = cart[p.id] || 0;
  if (p.stock === 0) return `<button class="btn btn-disabled ${size}" disabled>Agotado</button>`;
  if (q === 0) {
    return `<button type="button" class="btn btn-primary btn-block ${size}" data-add="${p.id}">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
      Añadir al carrito</button>`;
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
  if (p.stock <= 5) return `<span class="stock low">¡Solo quedan ${p.stock}!</span>`;
  return `<span class="stock ok">En stock</span>`;
}

function renderCatalog() {
  const list = visibleProducts();
  const grid = $("#productGrid");
  $("#resultsInfo").textContent = list.length === 1 ? "1 tebeo" : `${list.length} tebeos`;
  if (!list.length) {
    grid.innerHTML = `<div class="empty-results"><p>No hemos encontrado nada con «${escapeHTML(query)}».</p><button type="button" class="btn btn-ghost" id="clearSearch">Ver todo el catálogo</button></div>`;
    return;
  }
  grid.innerHTML = list.map((p) => `
    <article class="card">
      <button type="button" class="card-cover" data-detail="${p.id}" aria-label="Ver detalles de ${escapeHTML(p.title)}">
        ${coverHTML(p)}
        ${p.badge ? `<span class="badge">${escapeHTML(p.badge)}</span>` : ""}
      </button>
      <div class="card-body">
        <h3 class="card-title"><button type="button" class="link-btn" data-detail="${p.id}">${escapeHTML(p.title)}</button></h3>
        <p class="card-meta">${metaText(p)}</p>
        <p class="card-desc">${escapeHTML(p.short)}</p>
        <div class="card-price">
          <span class="price">${fmt(p.price)}</span>
          ${p.oldPrice ? `<s class="old-price">${fmt(p.oldPrice)}</s>` : ""}
          ${stockHTML(p)}
        </div>
        <div class="card-actions" data-actions="${p.id}">${buyControlsHTML(p)}</div>
      </div>
    </article>`).join("");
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
    <a class="pd-cover" href="${p.img}" target="_blank" rel="noopener" title="Ver la foto en grande">${coverHTML(p)}<span class="zoom-hint">🔍 Ver en grande</span></a>
    <div class="pd-info">
      ${p.badge ? `<span class="badge static">${escapeHTML(p.badge)}</span>` : ""}
      <h2 id="pdTitle">${escapeHTML(p.title)}</h2>
      <p class="pd-price"><span class="price">${fmt(p.price)}</span> ${p.oldPrice ? `<s class="old-price">${fmt(p.oldPrice)}</s>` : ""}</p>
      <p>${escapeHTML(p.long)}</p>
      <ul class="pd-specs">
        <li><strong>Tipo:</strong> ${metaText(p)}</li>
        <li><strong>Formato:</strong> Reedición facsímil${p.type === "cuaderno" ? " apaisada" : ""}</li>
        <li><strong>Disponibilidad:</strong> ${stockHTML(p)}</li>
      </ul>
      <div class="pd-actions">${buyControlsHTML(p, "btn-lg")}</div>
      ${cart[p.id] ? `<button type="button" class="btn btn-ghost btn-block" data-open-cart>Ver carrito y finalizar compra</button>` : ""}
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
        <p>Echa un vistazo al catálogo y pulsa «Añadir al carrito» en lo que te guste.</p>
        <button type="button" class="btn btn-primary" data-close data-goto="catalogo">Ver el catálogo</button>
      </div>`;
    foot.innerHTML = "";
    return;
  }

  content.innerHTML = `<ul class="cart-list">${Object.entries(cart).map(([id, q]) => {
    const p = byId(id);
    return `
      <li class="cart-item">
        <div class="cart-thumb">${coverHTML(p, "cover-sm")}</div>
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
    <button type="button" class="btn btn-primary btn-lg btn-block" id="goCheckout">Finalizar compra →</button>
    <button type="button" class="btn btn-ghost btn-block" data-close>Seguir comprando</button>`;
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
        <button type="submit" class="btn btn-primary btn-lg btn-block">Confirmar pedido</button>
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
      $("#formError").textContent = invalid.some((el) => el.name === "terms") && invalid.length === 1
        ? "Marca la casilla de las condiciones de compra para continuar."
        : "Revisa los campos marcados en rojo.";
      invalid[0].focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    renderConfirmation(data);
  });
}

function renderConfirmation(data) {
  const method = data.shipping;
  const total = subtotal() + shippingCost(method);
  const orderNo = "KA-" + Date.now().toString().slice(-6);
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
  void b.offsetWidth; // reinicia la animación
  b.classList.add("bump");
}

// ---------- Render general ----------
function renderAll() {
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
  if (d.detail) return openDetail(d.detail);

  if (el.id === "openCart" || "openCart" in d) {
    document.querySelectorAll("dialog[open]").forEach((dlg) => dlg.close());
    $("#cartDrawer").showModal();
    $("#toast").classList.remove("show");
    return;
  }
  if (el.id === "goCheckout") return openCheckout();
  if (el.id === "clearSearch") { query = ""; $("#search").value = ""; return renderCatalog(); }

  if ("close" in d) {
    el.closest("dialog")?.close();
    if (d.goto) document.getElementById(d.goto)?.scrollIntoView({ behavior: "smooth" });
  }

  if (d.filter) {
    filter = d.filter;
    document.querySelectorAll("[data-filter]").forEach((c) => {
      const on = c === el;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", on);
    });
    renderCatalog();
  }
});

// Cerrar los diálogos al pulsar fuera de ellos
document.querySelectorAll("dialog").forEach((dlg) => {
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});
$("#productDialog").addEventListener("close", () => { detailId = null; });

$("#search").addEventListener("input", (e) => { query = e.target.value; renderCatalog(); });
$("#sort").addEventListener("change", (e) => { sortBy = e.target.value; renderCatalog(); });

// Sincroniza el carrito si se abre la tienda en varias pestañas
window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) { cart = loadCart(); renderAll(); } });

// Botón «Letra más grande» (se recuerda para la próxima visita)
const textBtn = $("#textSize");
function applyTextSize(big) {
  document.documentElement.classList.toggle("text-xl", big);
  textBtn.setAttribute("aria-pressed", big);
  textBtn.innerHTML = big ? "A− <span class=\"ts-label\">Letra normal</span>" : "A+ <span class=\"ts-label\">Letra más grande</span>";
  textBtn.setAttribute("aria-label", big ? "Letra normal" : "Letra más grande");
  localStorage.setItem("kiosco-letra", big ? "grande" : "normal");
}
textBtn.addEventListener("click", () => applyTextSize(!document.documentElement.classList.contains("text-xl")));
applyTextSize(localStorage.getItem("kiosco-letra") === "grande");

renderAll();
