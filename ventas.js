/* =========================================================
   reediciones.com/ventas · Panel de ventas
   Muestra las compras hechas con Stripe. Solo se ve con la
   contraseña de edición (la comprueba el servidor).
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
  const fmt = (n) => euros.format(n || 0);
  const fecha = (ms) => new Date(ms).toLocaleString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const ESTADOS = {
    "pagado":    { txt: "✅ Pagado", cls: "ok" },
    "pendiente": { txt: "⏳ Pendiente de pago", cls: "wait" },
    "sin-pagar": { txt: "✖ No se pagó", cls: "off" },
    "devuelto":  { txt: "↩ Dinero devuelto", cls: "off" }
  };

  let ventas = [];
  let avisos = [];          // avisos de devolución que mandan los clientes desde /envios
  let filtro = "todas";
  let periodo = "total";    // total · semana · mes · meses · anos

  // ---------- Cuadro de cada pedido pagado: factura y paquete ----------
  // Cada paso es amarillo mientras falta y se pone verde, con la fecha, al hacerlo.
  const cuando = (iso) => new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  function cuadroPasos(v) {
    const f = v.factura;
    const facHecha = Boolean(f?.enviada);
    const paq = v.enviado && v.enviado !== true ? v.enviado : null;
    return `
      <div class="v-pasos">
        <div class="v-paso ${facHecha ? "is-hecho" : "is-falta"}">
          ${facHecha
            ? `<div class="v-paso-fila">
                 <div>
                   <p class="v-paso-tit">🧾 Factura nº <strong>${f.numero}</strong></p>
                   <p class="v-paso-fecha">✓ Enviada al cliente<br>el ${esc(cuando(f.enviada))}</p>
                 </div>
                 <div class="v-paso-der">
                   <button type="button" class="v-paso-mini" data-factura="${esc(v.id)}">Volver a enviar</button>
                   <a class="v-paso-ver" href="${esc(f.url)}" target="_blank" rel="noopener">Ver la factura ↗</a>
                 </div>
               </div>`
            : `<p class="v-paso-tit">🧾 Factura ${f ? `nº <strong>${f.numero}</strong>` : "<em>(sin hacer)</em>"}</p>
               <button type="button" class="v-paso-btn" data-factura="${esc(v.id)}">📧 Enviar factura</button>
               ${f?.error ? `<p class="v-paso-error">No ha salido: ${esc(f.error)}</p>` : ""}
               ${f ? `<a class="v-paso-ver" href="${esc(f.url)}" target="_blank" rel="noopener">Ver la factura ↗</a>` : ""}`}
        </div>
        <div class="v-paso ${v.enviado ? "is-hecho" : "is-falta"}">
          ${v.enviado
            ? `<div class="v-paso-fila">
                 <div>
                   <p class="v-paso-tit">📦 Paquete</p>
                   <p class="v-paso-fecha">✓ Paquete enviado${paq ? `<br>el ${esc(cuando(paq))}` : ""}</p>
                 </div>
                 <div class="v-paso-der">
                   <button type="button" class="v-paso-mini" data-ship="${esc(v.id)}">Desmarcar</button>
                 </div>
               </div>`
            : `<p class="v-paso-tit">📦 Paquete</p>
               <button type="button" class="v-paso-btn" data-ship="${esc(v.id)}">📦 Paquete enviado</button>`}
        </div>
      </div>`;
  }

  // ---------- Periodo: total, última semana, último mes, un mes o un año ----------
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function rellenarPeriodos() {
    const ahora = new Date();
    const fechas = ventas.map((v) => new Date(v.fecha)).concat([ahora]);
    const meses = [...new Set(fechas.map((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`))].sort().reverse();
    const anos = [...new Set(fechas.map((d) => d.getFullYear()))].sort().reverse();
    const mesSel = $("#selMes").value, anoSel = $("#selAno").value;
    $("#selMes").innerHTML = meses.map((m) => { const [a, n] = m.split("-"); return `<option value="${m}">${MESES[n - 1]} de ${a}</option>`; }).join("");
    $("#selAno").innerHTML = anos.map((a) => `<option value="${a}">${a}</option>`).join("");
    if (meses.includes(mesSel)) $("#selMes").value = mesSel;
    if (anos.map(String).includes(anoSel)) $("#selAno").value = anoSel;
  }
  function enPeriodo(v) {
    const d = new Date(v.fecha), ahora = Date.now();
    if (periodo === "semana") return v.fecha >= ahora - 7 * 864e5;
    if (periodo === "mes") return v.fecha >= ahora - 30 * 864e5;
    if (periodo === "meses") return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` === $("#selMes").value;
    if (periodo === "anos") return String(d.getFullYear()) === $("#selAno").value;
    return true;
  }
  function textoPeriodo() {
    if (periodo === "semana") return "Mostrando: los últimos 7 días";
    if (periodo === "mes") return "Mostrando: los últimos 30 días";
    if (periodo === "meses") return `Mostrando: ${$("#selMes").selectedOptions[0]?.textContent || ""}`;
    if (periodo === "anos") return `Mostrando: el año ${$("#selAno").value}`;
    return "Mostrando: todas las ventas";
  }

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2500);
  }

  async function cargar() {
    $("#status").hidden = false; $("#status").textContent = "Cargando las ventas…";
    const res = await fetch("/api/ventas", { cache: "no-store", credentials: "same-origin" }).catch(() => null);
    if (!res) { $("#status").textContent = "No hay conexión. Pulsa «Actualizar» para probar otra vez."; return; }
    if (res.status === 401) { $("#status").hidden = true; $("#panel").hidden = true; $("#loginForm").hidden = false; $("#password").focus(); return; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { $("#status").textContent = data.error || "No se han podido cargar las ventas."; return; }
    ventas = data.ventas || [];
    const r2 = await fetch("/api/devoluciones", { cache: "no-store", credentials: "same-origin" }).catch(() => null);
    avisos = r2?.ok ? ((await r2.json().catch(() => ({}))).avisos || []) : [];
    unirAvisos();
    rellenarPeriodos();
    $("#loginForm").hidden = true; $("#status").hidden = true; $("#panel").hidden = false;
    pintar();
  }

  // cada aviso se junta con su compra: por número de pedido o, si no, por el correo
  function unirAvisos() {
    for (const v of ventas) v.avisos = [];
    for (const a of avisos) {
      const pagadas = ventas.filter((v) => v.estado === "pagado" || v.estado === "devuelto");
      const v = (a.pedido && pagadas.find((x) => String(x.numero) === a.pedido && (!a.email || x.email.toLowerCase() === a.email)))
        || (a.pedido && pagadas.find((x) => String(x.numero) === a.pedido))
        || pagadas.find((x) => x.email && x.email.toLowerCase() === a.email);
      a.venta = v || null;
      if (v) v.avisos.push(a);
    }
  }

  function pintarAvisos() {
    const pendientes = avisos.filter((a) => !a.resuelta);
    const resueltos = avisos.filter((a) => a.resuelta);
    const caja = (a) => `
      <article class="v-aviso${a.resuelta ? " is-done" : ""}">
        <p class="v-aviso-titulo">↩️ ${a.resuelta ? "Devolución resuelta" : "Va a devolver"}: <strong>${esc(a.que)}</strong></p>
        <p class="v-aviso-fecha">Avisó el ${esc(fecha(Date.parse(a.fecha)))}</p>
        <p><strong>${esc(a.nombre)}</strong> · <a href="mailto:${esc(a.email)}">${esc(a.email)}</a>${a.pedido ? ` · dice que es el pedido nº ${esc(a.pedido)}` : ""}</p>
        ${a.motivo ? `<p class="v-aviso-motivo">Motivo: «${esc(a.motivo)}»</p>` : ""}
        <p class="v-aviso-match">${a.venta ? `✓ Es ${a.venta.numero ? `el <strong>pedido nº ${a.venta.numero}</strong>` : "su compra"} (${fmt(a.venta.total)})` : "⚠️ No encuentro su compra con ese correo. Búscala a mano o escríbele."}</p>
        <div class="v-aviso-botones">
          ${a.venta ? `<button type="button" class="btn btn-soft" data-ver-pedido="${esc(a.venta.id)}">Ver el pedido</button>` : ""}
          <button type="button" class="btn ${a.resuelta ? "btn-soft" : "btn-buy"}" data-resolver="${esc(a.id)}">${a.resuelta ? "Volver a marcar como pendiente" : "✓ Ya está resuelto"}</button>
        </div>
      </article>`;
    $("#avisos").innerHTML = pendientes.length || resueltos.length ? `
      <h2 class="v-avisos-titulo">↩️ Avisos de devolución ${pendientes.length ? `<span class="v-avisos-num">${pendientes.length}</span>` : ""}</h2>
      ${pendientes.length ? pendientes.map(caja).join("") : `<p class="v-empty-small">No hay devoluciones pendientes.</p>`}
      ${resueltos.length ? `<details class="v-avisos-viejos"><summary>${resueltos.length === 1 ? "Ver la que ya está resuelta" : `Ver las ${resueltos.length} que ya están resueltas`}</summary>${resueltos.map(caja).join("")}</details>` : ""}` : "";
  }

  function resumen() {
    const delPeriodo = ventas.filter(enPeriodo);
    const pagadas = delPeriodo.filter((v) => v.estado === "pagado");
    $("#sumMoney").textContent = fmt(pagadas.reduce((a, v) => a + v.total - v.devuelto, 0));
    $("#sumPaid").textContent = pagadas.length;
    $("#sumToShip").textContent = pagadas.filter((v) => !v.enviado).length;
    $("#sumPending").textContent = delPeriodo.filter((v) => v.estado === "pendiente").length;
    $("#periodoTxt").textContent = textoPeriodo();
    const n = delPeriodo.filter((v) => v.estado === "pagado" || v.estado === "devuelto").length;
    $("#excelSub").textContent = n === 1 ? "1 venta pagada" : `${n} ventas pagadas`;
  }

  function tarjeta(v) {
    const e = ESTADOS[v.estado] || ESTADOS.pendiente;
    const d = v.direccion || {};
    const lineaCiudad = [d.cp, d.ciudad].filter(Boolean).join(" ") + (d.provincia ? ` (${d.provincia})` : "");
    const direccion = [v.nombre, d.calle, lineaCiudad].filter(Boolean).join("\n");
    return `
    <article class="v-card ${e.cls}${v.enviado ? " is-sent" : ""}">
      <header class="v-card-head">
        ${v.numero ? `<span class="v-num-pedido">Pedido nº ${v.numero}</span>` : ""}
        <p class="v-date">${esc(fecha(v.fecha))}</p>
        <span class="v-pill ${e.cls}">${e.txt}</span>
      </header>
      ${v.estado === "pagado" || v.factura ? cuadroPasos(v) : ""}

      ${(v.avisos || []).filter((a) => !a.resuelta).map((a) => `<p class="v-alert v-alert-dev">↩️ El cliente va a devolver: <strong>${esc(a.que)}</strong>${a.motivo ? ` · Motivo: «${esc(a.motivo)}»` : ""}</p>`).join("")}
      <div class="v-grid">
        <div>
          <h3>Quién lo ha comprado</h3>
          <p class="v-big">${esc(v.nombre) || "<em>Sin nombre todavía</em>"}</p>
          ${v.email ? `<p>✉️ <a href="mailto:${esc(v.email)}">${esc(v.email)}</a></p>` : "<p>✉️ <em>Sin correo todavía</em></p>"}
          ${v.telefono ? `<p>📞 <a href="tel:${esc(v.telefono)}">${esc(v.telefono)}</a></p>` : ""}
        </div>
        <div>
          <h3>Dónde enviarlo</h3>
          ${d.calle ? `<p class="v-address">${esc(direccion).replace(/\n/g, "<br>")}</p>
            <button type="button" class="btn btn-soft v-copy" data-copy="${esc(direccion)}">📋 Copiar dirección</button>`
            : "<p><em>Todavía no hay dirección</em></p>"}
          ${v.fueraDePeninsula ? `<p class="v-alert">⚠️ Esta dirección no es de la península. Solo enviamos a la península: habría que devolverle el dinero.</p>` : ""}
        </div>
        <div>
          <h3>Qué ha comprado</h3>
          <p class="v-total-linea"><span>Total</span><strong>${fmt(v.total)}</strong></p>
          ${v.devuelto ? `<p class="v-total-linea v-devuelto"><span>Devuelto</span><strong>− ${fmt(v.devuelto)}</strong></p>` : ""}
          <div class="v-det-fila">
            <button type="button" class="v-det-btn" data-ver-detalle aria-expanded="false">🔍 Detalle</button>
            <button type="button" class="v-det-btn v-det-excel v-det-mini" data-excel-venta="${esc(v.id)}">📊 Pedido a Excel</button>
            <button type="button" class="v-det-btn v-det-mail v-det-mini" data-mail-venta="${esc(v.id)}">✉️ Enviar por mail</button>
          </div>
          <div class="v-detalle" hidden>
          <ul class="v-items">${v.productos.map((p) => `<li><span><span class="v-qty">${p.cantidad} ×</span> <b>${esc(p.nombre)}</b>${p.codigo || p.serie ? `<small class="v-ref">${[p.codigo ? `Ref. ${esc(p.codigo)}` : "", esc(p.serie || "")].filter(Boolean).join(" · ")}${p.cantidad > 1 && p.precio ? ` · ${fmt(p.precio)} cada uno` : ""}</small>` : ""}</span><strong>${fmt(p.total)}</strong></li>`).join("") || "<li><em>Sin productos</em></li>"}</ul>
          <dl class="v-totals">
            <div><dt>Tebeos</dt><dd>${fmt(v.subtotal)}</dd></div>
            ${v.descuento ? `<div><dt>Descuento</dt><dd>− ${fmt(v.descuento)}</dd></div>` : ""}
            <div><dt>Envío</dt><dd>${fmt(v.envio)}</dd></div>
            <div class="v-total"><dt>Total</dt><dd>${fmt(v.total)}</dd></div>
          </dl>
          </div>
          ${v.estado === "sin-pagar" || v.estado === "pendiente" ? `<button type="button" class="btn btn-soft v-delete" data-eliminar="${esc(v.id)}">🗑 Eliminar esta compra no pagada</button>` : ""}
          <div class="v-pago-fila">
            ${v.estado === "pagado" && v.total - v.devuelto > 0.001 ? `<button type="button" class="btn btn-soft v-refund" data-refund="${esc(v.id)}">↩️ Devolver dinero</button>` : ""}
            ${v.pagoId ? `<a class="v-stripe" href="https://dashboard.stripe.com/payments/${esc(v.pagoId)}" target="_blank" rel="noopener">Ver este pago en Stripe ↗</a>` : ""}
          </div>
        </div>
      </div>
    </article>`;
  }

  function pintar() {
    resumen();
    pintarAvisos();
    const q = $("#search").value.trim().toLowerCase();
    const lista = ventas.filter((v) => {
      if (!enPeriodo(v)) return false;
      if (filtro === "por-enviar" && !(v.estado === "pagado" && !v.enviado)) return false;
      if (filtro === "avisadas" && !(v.avisos || []).length) return false;
      if (!["todas", "por-enviar", "avisadas"].includes(filtro) && v.estado !== filtro) return false;
      if (!q) return true;
      if (/^\d+$/.test(q)) return String(v.numero) === q;
      return [v.nombre, v.email, ...v.productos.map((p) => `${p.nombre} ${p.codigo || ""} ${p.serie || ""}`)].join(" ").toLowerCase().includes(q);
    });
    $("#list").innerHTML = lista.length ? lista.map(tarjeta).join("")
      : `<p class="v-empty">${ventas.length ? "No hay ventas con este filtro." : "Todavía no hay ninguna venta. Cuando alguien compre, aparecerá aquí."}</p>`;
  }

  // ---------- Botones ----------
  $("#reload").addEventListener("click", () => cargar());
  document.querySelectorAll("[data-periodo]").forEach((b) => b.addEventListener("click", () => {
    periodo = b.dataset.periodo;
    document.querySelectorAll("[data-periodo]").forEach((x) => x.classList.toggle("is-on", x === b));
    $("#elegirMes").hidden = periodo !== "meses";
    $("#elegirAno").hidden = periodo !== "anos";
    pintar();
  }));
  $("#selMes").addEventListener("change", pintar);

  // ---------- Generar Excel con las ventas pagadas del periodo elegido ----------
  const fh = (ms) => ms ? new Date(ms).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  function nombreArchivo() {
    if (periodo === "semana") return "ultima-semana";
    if (periodo === "mes") return "ultimo-mes";
    if (periodo === "meses") { const [a, m] = $("#selMes").value.split("-"); return `${MESES[m - 1]}-${a}`; }
    if (periodo === "anos") return `año-${$("#selAno").value}`;
    return "todas";
  }
  $("#excelBtn").addEventListener("click", () => {
    const lista = ventas.filter(enPeriodo).filter((v) => v.estado === "pagado" || v.estado === "devuelto").sort((a, b) => a.fecha - b.fecha);
    if (!lista.length) { toast("No hay ventas pagadas en este periodo"); return; }
    const cab = ["Nº pedido", "Fecha del pedido", "Fecha del pago", "Nº factura", "Importe total", "Cliente", "Dirección", "Código postal", "Ciudad", "Provincia", "Teléfono", "Correo"];
    const filas = lista.map((v) => {
      const d = v.direccion || {};
      return [v.numero ?? "", fh(v.fecha), fh(v.fechaPago || v.fecha), v.factura?.numero ?? "", { v: Math.round(v.total * 100) / 100 },
        v.nombre || "", d.calle || "", d.cp || "", d.ciudad || "", d.provincia || "", v.telefono || "", v.email || ""];
    });
    const total = lista.reduce((a, v) => a + v.total, 0);
    filas.push([], ["", "", "", "TOTAL", { v: Math.round(total * 100) / 100 }, `${lista.length} ventas`]);
    const blob = window.crearExcel("Ventas", cab, filas, [11, 17, 17, 10, 13, 24, 32, 12, 16, 14, 15, 30]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ventas-reediciones-${nombreArchivo()}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    $("#exTexto").innerHTML = `Con <strong>${lista.length} ${lista.length === 1 ? "venta pagada" : "ventas pagadas"}</strong> (${esc(textoPeriodo().replace("Mostrando: ", ""))}).<span class="ex-pc"><br>Archivo: <strong>${esc(a.download)}</strong></span>`;
    $("#excelDialog").showModal();
  });
  // ---------- Excel de una sola compra: datos del cliente, una línea en blanco y los tebeos ----------
  let catalogo = null;
  const cargarCatalogo = async () => {
    if (catalogo) return catalogo;
    try { const r = await fetch("/api/catalog", { cache: "no-store" }); const c = await r.json(); if (c && c.products) catalogo = c; } catch {}
    return catalogo || { products: [], sections: [] };
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ver-detalle]");
    if (!b) return;
    const caja = b.closest("div").nextElementSibling;
    const abrir = caja.hidden;
    caja.hidden = !abrir;
    b.setAttribute("aria-expanded", String(abrir));
    b.classList.toggle("is-open", abrir);
  });
  // Hace el Excel de una compra: { blob, nombre }
  async function excelPedido(v) {
    const cat = await cargarCatalogo();
    const prod = (p) => cat.products.find((x) => x.codigo && x.codigo === p.codigo) || cat.products.find((x) => x.title === p.nombre) || {};
    const seccion = (x) => cat.sections.find((s) => s.id === x.section) || {};
    // Colección: el nombre del cuadrado de la página de inicio (los infantiles van todos en «Tebeos infantiles»)
    const coleccion = (x, p) => { const s = seccion(x); return s.group === "originales" ? ((cat.groups || []).find((g) => g.id === "originales")?.title || "Tebeos infantiles") : (s.title || p.serie || ""); };
    // Apartado: el texto azul que sale encima del título en la tienda
    const apartado = (x) => x.series ? `Colección «${x.series}»` : x.section === "almanaques" && x.year ? `Almanaque · ${x.year}` : [seccion(x).title, x.year].filter(Boolean).join(" · ");
    const d = v.direccion || {};
    const n = (x) => ({ v: Math.round((x || 0) * 100) / 100 });
    const T = (t) => ({ t, h: true });   // texto en negrita con fondo amarillo
    const L = (t) => ({ t, b: true });   // texto en negrita
    const R = (t) => ({ t, d: true });   // texto en negrita, pegado a la derecha (junto a su dato)
    // por cada tebeo: importe sin descuento, descuento y lo que queda
    const lineas = v.productos.map((p) => {
      const bruto = Math.round((p.precio || 0) * p.cantidad * 100) / 100 || p.total;
      return { p, x: prod(p), bruto, dto: Math.max(0, Math.round((bruto - p.total) * 100) / 100) };
    });
    const suma = (f) => lineas.reduce((t, l) => t + f(l), 0);
    // en vez del importe, el código que puso el cliente y su porcentaje (QQ30 · 30 %)
    const pct = v.subtotal ? Math.round((v.descuento / v.subtotal) * 100) : 0;
    const codigoDto = v.descuento > 0 ? `${v.cupon || "Con descuento"}${pct ? ` · ${pct} %` : ""}` : "Sin descuento";
    const dirCompleta = [d.calle, [d.cp, d.ciudad].filter(Boolean).join(" ") + (d.provincia ? ` (${d.provincia})` : "")].filter((x) => x && x.trim()).join(", ");
    const filas = [
      // los números como texto, para que queden a la izquierda, junto a su nombre
      ["", R("Fecha de compra"), fh(v.fecha), R("Nº pedido"), String(v.numero ?? "")],
      ["", R("Cliente"), v.nombre || "", R("Nº factura"), String(v.factura?.numero ?? "")],
      ["", R("Email"), v.email || "", R("Teléfono"), String(v.telefono || "")],
      ["", R("Dirección"), dirCompleta],
      [],
      [T("Cantidad"), T("Referencia"), T("Nombre"), T("Colección"), T("Apartado"), T("Precio unidad"), T("Importe"), T("Código de descuento"), T("Importe con descuento")],
      ...lineas.map(({ p, x, bruto, dto }) => [p.cantidad, p.codigo || x.codigo || "", p.nombre, coleccion(x, p), apartado(x), n(p.precio), n(bruto), codigoDto, n(p.total)]),
      [],
      ["", "", "", "", "", L("Suma de los tebeos"), n(suma((l) => l.bruto)), codigoDto, n(suma((l) => l.p.total))],
      ["", "", "", "", "", "", "", L("Envío"), n(v.envio)],
      ["", "", "", "", "", "", "", L("TOTAL"), n(v.total)]
    ];
    return { blob: window.crearExcel("Pedido", null, filas, [10, 18, 42, 30, 34, 19, 13, 22, 22]), nombre: `pedido-${v.numero || "sin-numero"}-reediciones.xlsx` };
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-excel-venta]");
    if (!b) return;
    const v = ventas.find((x) => x.id === b.dataset.excelVenta);
    if (!v) return;
    const { blob, nombre } = await excelPedido(v);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    $("#exTexto").innerHTML = `Con la compra <strong>${v.numero ? "nº " + esc(String(v.numero)) : "sin número"}</strong> de <strong>${esc(v.nombre || "sin nombre")}</strong>.<span class="ex-pc"><br>Archivo: <strong>${esc(a.download)}</strong></span>`;
    $("#excelDialog").showModal();
  });
  // Enviar el Excel de la compra por correo a la tienda
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-mail-venta]");
    if (!b) return;
    const v = ventas.find((x) => x.id === b.dataset.mailVenta);
    if (!v) return;
    const antes = b.textContent;
    b.disabled = true; b.textContent = "⏳ Enviando…";
    try {
      const { blob, nombre } = await excelPedido(v);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = ""; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const res = await fetch("/api/pedido-mail", {
        method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
        body: JSON.stringify({ asunto: `${v.numero ?? "Sin número"}  ${v.nombre || "Sin nombre"}`, archivo: nombre, contenido: btoa(bin) })
      }).catch(() => null);
      const data = await res?.json().catch(() => ({})) || {};
      if (res?.ok && data.ok) {
        $("#mailTexto").innerHTML = `El Excel de la compra <strong>${v.numero ? "nº " + esc(String(v.numero)) : "sin número"}</strong> de <strong>${esc(v.nombre || "sin nombre")}</strong> se ha enviado a <strong>${esc(data.a || "")}</strong>.`;
        $("#mailDialog").showModal();
      } else toast(data.error || "No se ha podido enviar. Prueba otra vez.");
    } finally { b.disabled = false; b.textContent = antes; }
  });
  $("#mailOk").addEventListener("click", () => $("#mailDialog").close());
  $("#mailDialog").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $("#exOk").addEventListener("click", () => $("#excelDialog").close());
  $("#excelDialog").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $("#selAno").addEventListener("change", pintar);
  $("#search").addEventListener("input", pintar);
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    filtro = b.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("is-on", x === b));
    pintar();
  }));

  $("#avisos").addEventListener("click", async (e) => {
    const ver = e.target.closest("[data-ver-pedido]");
    if (ver) {
      const v = ventas.find((x) => x.id === ver.dataset.verPedido);
      filtro = "todas";
      document.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("is-on", x.dataset.filter === "todas"));
      $("#search").value = v?.numero ? String(v.numero) : (v?.email || "");
      pintar();
      $("#list").scrollIntoView({ behavior: "smooth" });
      return;
    }
    const b = e.target.closest("[data-resolver]");
    if (!b) return;
    const a = avisos.find((x) => x.id === b.dataset.resolver);
    b.disabled = true;
    const res = await fetch("/api/devolucion-resuelta", {
      method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: a.id, resuelta: !a.resuelta })
    }).catch(() => null);
    if (res?.ok) { a.resuelta = a.resuelta ? undefined : new Date().toISOString(); toast(a.resuelta ? "✓ Marcado como resuelto" : "Vuelve a estar pendiente"); pintar(); }
    else { b.disabled = false; toast(res?.status === 401 ? "Vuelve a poner la contraseña" : "No se ha podido guardar"); if (res?.status === 401) cargar(); }
  });

  $("#list").addEventListener("click", async (e) => {
    const copy = e.target.closest("[data-copy]");
    if (copy) {
      await navigator.clipboard.writeText(copy.dataset.copy).then(() => toast("📋 Dirección copiada"), () => toast("No se ha podido copiar"));
      return;
    }
    const del = e.target.closest("[data-eliminar]");
    if (del) {
      const v = ventas.find((x) => x.id === del.dataset.eliminar);
      const aviso = v.estado === "pendiente" ? "\n\nOjo: si esta persona está pagando ahora mismo, ya no podrá terminar el pago." : "";
      if (!confirm(`¿Eliminar esta compra que no se pagó${v.nombre ? ` (${v.nombre})` : ""}?\n\nDesaparecerá de esta lista. No se puede deshacer.${aviso}`)) return;
      del.disabled = true;
      const res = await fetch("/api/eliminar-venta", {
        method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: v.id })
      }).catch(() => null);
      const data = await res?.json().catch(() => ({})) || {};
      if (res?.ok) { ventas = ventas.filter((x) => x.id !== v.id); unirAvisos(); toast("🗑 Compra eliminada"); pintar(); }
      else { del.disabled = false; toast(res?.status === 401 ? "Vuelve a poner la contraseña" : (data.error || "No se ha podido eliminar")); if (res?.status === 401) cargar(); }
      return;
    }
    const fac = e.target.closest("[data-factura]");
    if (fac) {
      const v = ventas.find((x) => x.id === fac.dataset.factura);
      if (v.factura?.enviada && !confirm(`¿Volver a enviar la factura nº ${v.factura.numero} a ${v.email}?`)) return;
      fac.disabled = true;
      const res = await fetch("/api/factura-enviar", {
        method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: v.id })
      }).catch(() => null);
      const data = await res?.json().catch(() => ({})) || {};
      if (data.numero) v.factura = { numero: data.numero, url: data.url, enviada: data.enviada || v.factura?.enviada || null, error: data.error || "" };
      fac.disabled = false;
      if (res?.status === 401) { toast("Vuelve a poner la contraseña"); cargar(); return; }
      toast(res?.ok ? `📧 Factura nº ${data.numero} enviada a ${v.email}` : (data.error || "No se ha podido enviar"));
      pintar();
      return;
    }
    const refund = e.target.closest("[data-refund]");
    if (refund) { abrirDevolver(ventas.find((x) => x.id === refund.dataset.refund)); return; }
    const ship = e.target.closest("[data-ship]");
    if (!ship) return;
    const v = ventas.find((x) => x.id === ship.dataset.ship);
    ship.disabled = true;
    const res = await fetch("/api/enviado", {
      method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: v.id, enviado: !v.enviado })
    }).catch(() => null);
    const r = await res?.json().catch(() => ({})) || {};
    if (res?.ok) { v.enviado = r.enviado || false; toast(v.enviado ? "📦 Paquete marcado como enviado" : "Desmarcado"); pintar(); }
    else { ship.disabled = false; toast(res?.status === 401 ? "Vuelve a poner la contraseña" : "No se ha podido guardar"); if (res?.status === 401) cargar(); }
  });

  // ---------- Devolver dinero ----------
  // Paso 1: elegir cuánto. Paso 2: «¿Seguro?». Paso 3: se devuelve.
  let aDevolver = null;
  const dlg = $("#refundDialog");
  const queda = (v) => Math.round((v.total - v.devuelto) * 100) / 100;
  function importeElegido() {
    if (!aDevolver) return 0;
    if ($("#rfTodo").checked) return queda(aDevolver);
    return Math.round(Number(String($("#rfImporte").value).replace(",", ".")) * 100) / 100;
  }
  function pintarDevolver() {
    const n = importeElegido();
    const ok = n > 0 && n <= queda(aDevolver) + 0.001;
    $("#rfError").textContent = !$("#rfTodo").checked && $("#rfImporte").value && !ok
      ? `Escribe una cantidad entre 0,01 € y ${fmt(queda(aDevolver))}.` : "";
    $("#rfGo").disabled = !ok;
    $("#rfGo").textContent = ok ? `Siguiente: devolver ${fmt(n)}` : "Siguiente";
  }
  function paso(n) {
    $("#rfPaso1").hidden = n !== 1; $("#rfPaso2").hidden = n !== 2;
  }
  function abrirDevolver(v) {
    aDevolver = v;
    $("#rfQuien").textContent = `${v.numero ? `Pedido nº ${v.numero} · ` : ""}${v.nombre || v.email || ""}`;
    $("#rfTodoTxt").textContent = fmt(queda(v));
    $("#rfYa").textContent = v.devuelto ? `Ya se le han devuelto ${fmt(v.devuelto)}.` : "";
    $("#rfTodo").checked = true; $("#rfImporte").value = ""; $("#rfError").textContent = "";
    paso(1); pintarDevolver();
    dlg.showModal();
  }
  $("#rfTodo").addEventListener("change", pintarDevolver);
  $("#rfParte").addEventListener("change", () => { $("#rfImporte").focus(); pintarDevolver(); });
  $("#rfImporte").addEventListener("input", () => { $("#rfParte").checked = true; pintarDevolver(); });
  $("#rfImporte").addEventListener("focus", () => { $("#rfParte").checked = true; pintarDevolver(); });
  $("#rfGo").addEventListener("click", () => {
    const n = importeElegido();
    $("#rfSeguro").innerHTML = `¿Seguro que quieres devolver <strong>${fmt(n)}</strong> a <strong>${esc(aDevolver.nombre || aDevolver.email || "este cliente")}</strong>?`;
    paso(2); $("#rfNo").focus();
  });
  $("#rfNo").addEventListener("click", () => paso(1));
  dlg.querySelectorAll("[data-rf-cerrar]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  $("#rfSi").addEventListener("click", async () => {
    const btn = $("#rfSi"); const n = importeElegido();
    btn.disabled = true; btn.textContent = "Devolviendo…";
    const res = await fetch("/api/devolver", {
      method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: aDevolver.id, importe: n })
    }).catch(() => null);
    const data = await res?.json().catch(() => ({})) || {};
    btn.disabled = false; btn.textContent = "Sí, devolver el dinero";
    if (res?.ok) {
      dlg.close();
      toast(`✓ Devueltos ${fmt(data.devuelto)}. Llegarán a su tarjeta en unos días.`);
      cargar();
    } else if (res?.status === 401) {
      dlg.close(); toast("Vuelve a poner la contraseña"); cargar();
    } else {
      paso(1); $("#rfError").textContent = data.error || "No se ha podido devolver el dinero. Prueba otra vez o hazlo desde Stripe.";
    }
  });

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Comprobando…"; $("#loginError").textContent = "";
    const res = await fetch("/api/login", {
      method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: $("#password").value })
    }).catch(() => null);
    const data = await res?.json().catch(() => ({})) || {};
    btn.disabled = false; btn.textContent = "Entrar";
    if (!res?.ok) { $("#loginError").textContent = data.error || "No se ha podido entrar"; return; }
    $("#password").value = "";
    cargar();
  });

  cargar();
})();
