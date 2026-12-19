/* =========================================================
   reediciones.com · Modo edición
   Botón «Editar» (abajo del todo) → contraseña → se puede añadir,
   cambiar y borrar productos y secciones, con fotos y vídeos.
   Todo se guarda en Cloudflare (ver functions/api).
   La contraseña NO está en este archivo: la comprueba el servidor.
   ========================================================= */

(() => {
  const body = document.body;
  const isAdmin = () => body.classList.contains("is-admin");
  const api = (path, opts = {}) => fetch(`/api/${path}`, { credentials: "same-origin", ...opts });

  // ---------- Entrar y salir ----------
  function setAdmin(on) {
    body.classList.toggle("is-admin", on);
    if (on) toast("✏️ Modo edición activado");
  }

  $("#editLogin").addEventListener("click", async () => {
    if (location.protocol === "file:") {
      alert("El modo edición funciona cuando la web está publicada en Cloudflare (o al probarla con «wrangler pages dev»). Abriendo el archivo directamente no se puede guardar nada.");
      return;
    }
    $("#loginError").textContent = "";
    $("#loginForm").reset();
    $("#loginDialog").showModal();
    $("#loginPassword").focus();
  });

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter || $("#loginForm button[type=submit]");
    btn.disabled = true; btn.textContent = "Comprobando…";
    try {
      const res = await api("login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ password: $("#loginPassword").value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se ha podido entrar");
      $("#loginDialog").close();
      setAdmin(true);
    } catch (err) {
      $("#loginError").textContent = err.message;
    } finally {
      btn.disabled = false; btn.textContent = "Entrar";
    }
  });

  $("#adminLogout").addEventListener("click", async () => {
    await api("logout", { method: "POST" }).catch(() => {});
    setAdmin(false);
    toast("Has salido del modo edición");
  });

  // al cargar, si la sesión sigue abierta, se entra directamente.
  // reediciones.com/#editar abre directamente la casilla de la contraseña.
  if (location.protocol !== "file:") {
    api("session").then((r) => r.ok ? r.json() : {}).then((d) => {
      if (d.admin) body.classList.add("is-admin");
      else if (location.hash === "#editar") $("#editLogin").click();
    }).catch(() => {});
  }
  window.addEventListener("hashchange", () => { if (location.hash === "#editar" && !isAdmin()) $("#editLogin").click(); });
  $("#adminHelp").addEventListener("click", () => $("#helpDialog").showModal());

  // ---------- Lista de descuentos (se leen de Stripe) ----------
  $("#adminDescuentos").addEventListener("click", async () => {
    const lista = $("#descLista"), estado = $("#descEstado");
    lista.innerHTML = ""; estado.hidden = false; estado.textContent = "Cargando…";
    $("#descuentosDialog").showModal();
    const res = await fetch("/api/descuentos", { credentials: "same-origin", cache: "no-store" }).catch(() => null);
    const data = await res?.json().catch(() => ({})) || {};
    if (!res?.ok) { estado.textContent = res?.status === 401 ? "Vuelve a pulsar «Editar» y pon la contraseña." : (data.error || "No se ha podido cargar la lista. Prueba otra vez."); return; }
    const d = data.descuentos || [];
    if (!d.length) { estado.textContent = "No hay ningún código de descuento activo."; return; }
    estado.hidden = true;
    lista.innerHTML = d.map((x) => `
      <li>
        <span class="desc-codigo">${escapeHTML(x.codigo)}</span>
        <span class="desc-pct">${x.porcentaje ? `${x.porcentaje} % de descuento` : `${String(x.euros).replace(".", ",")} € de descuento`}</span>
        <span class="desc-usos">${x.usos ? `Usado ${x.usos} ${x.usos === 1 ? "vez" : "veces"}` : "Aún no se ha usado"}</span>
        <button type="button" class="btn btn-soft desc-copiar" data-copiar="${attr(x.codigo)}">📋 Copiar</button>
      </li>`).join("");
  });
  $("#descLista").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copiar]");
    if (!b) return;
    await navigator.clipboard.writeText(b.dataset.copiar).then(() => toast(`📋 Copiado: ${b.dataset.copiar}`), () => toast("No se ha podido copiar"));
  });

  // ---------- Guardar el catálogo ----------
  async function saveCatalog(message = "✓ Guardado") {
    const res = await api("catalog", {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sections: SECTIONS, products: PRODUCTS, texts: TEXTS,
        groups: GROUPS.map(({ id, eyebrow, title, desc }) => ({ id, eyebrow, title, desc }))
      })
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { setAdmin(false); throw new Error("La sesión ha caducado. Vuelve a pulsar «Editar» y pon la contraseña."); }
    if (!res.ok) throw new Error(data.error || "No se ha podido guardar");
    // el servidor pone el código (AL001…) a los productos nuevos
    for (const p of PRODUCTS) if (data.codigos?.[p.id]) p.codigo = data.codigos[p.id];
    renderAll();
    toast(message);
  }

  // ---------- Subir fotos y vídeos ----------
  // Las fotos se reducen en el propio móvil u ordenador antes de subirlas (máx. 1600 px)
  async function shrinkImage(file) {
    if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return await new Promise((ok) => canvas.toBlob((b) => ok(b || file), "image/jpeg", 0.85));
    } catch { return file; }
  }

  async function upload(file, onProgress) {
    const blob = file.type.startsWith("image/") ? await shrinkImage(file) : file;
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/upload");
      xhr.setRequestHeader("content-type", blob.type || file.type);
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
      xhr.onload = () => {
        let data = {};
        try { data = JSON.parse(xhr.responseText); } catch {}
        xhr.status < 300 ? resolve(data.url) : reject(new Error(data.error || "No se ha podido subir el archivo"));
      };
      xhr.onerror = () => reject(new Error("Sin conexión. Inténtalo de nuevo."));
      xhr.send(blob);
    });
  }

  // Copia una foto de internet (pegando su enlace) a la web
  async function uploadFromUrl(url) {
    const res = await api("upload-url", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "No se ha podido copiar la foto de ese enlace");
    return data.url;
  }

  // ---------- Formulario de producto ----------
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "producto";

  function openProductForm(id, sectionId) {
    const p = id ? byId(id) : { section: sectionId || SECTIONS[0]?.id, price: 5, stock: 1 };
    const form = $("#productEditForm");
    form.innerHTML = `
      <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
      <h2 id="peTitle">${id ? "Editar producto" : "Añadir producto"}</h2>

      <div class="field">
        <label for="pePhoto">1. Foto de portada</label>
        <div class="upload-box">
          <img class="upload-preview" id="pePreview" src="${attr(p.img)}" alt="Portada actual" ${p.img ? "" : "hidden"}>
          <label class="btn btn-buy upload-btn">📷 ${p.img ? "Cambiar foto de portada" : "Elegir foto de portada"}
            <input type="file" id="pePhoto" name="photo" accept="image/*" class="file-input" aria-label="Archivo de la foto de portada"></label>
        </div>
        <input type="url" name="photoUrl" id="pePhotoUrl" class="url-input" placeholder="…o pega el enlace de la foto" aria-label="Enlace de la foto de portada">
        <small>Desde el móvil puedes hacer la foto en el momento.</small>
      </div>

      <div class="field">
        <label for="pePhoto2">2. Foto del interior (opcional)</label>
        <div class="upload-box">
          <img class="upload-preview" id="pePreview2" src="${attr(p.img2)}" alt="Interior actual" ${p.img2 ? "" : "hidden"}>
          <label class="btn btn-soft upload-btn">📷 ${p.img2 ? "Cambiar foto del interior" : "Elegir foto del interior"}
            <input type="file" id="pePhoto2" name="photo2" accept="image/*" class="file-input" aria-label="Archivo de la foto del interior"></label>
          ${p.img2 ? '<label class="check"><input type="checkbox" name="removePhoto2"> Quitar foto del interior</label>' : ""}
        </div>
        <input type="url" name="photo2Url" id="pePhoto2Url" class="url-input" placeholder="…o pega el enlace de la foto" aria-label="Enlace de la foto del interior">
        <small>Una página de dentro del tebeo. En la ficha se va alternando con la portada.</small>
      </div>

      <div class="field">
        <label>Vídeo (opcional)</label>
        <div class="upload-box">
          <span id="peVideoName">${p.video ? "✓ Tiene vídeo" : "Sin vídeo"}</span>
          <label class="btn btn-soft upload-btn">🎬 ${p.video ? "Cambiar vídeo" : "Añadir vídeo"}
            <input type="file" name="videoFile" accept="video/*" class="file-input" aria-label="Archivo de vídeo"></label>
          ${p.video ? '<label class="check"><input type="checkbox" name="removeVideo"> Quitar vídeo</label>' : ""}
        </div>
        <small>Un vídeo corto de móvil (máximo 24 MB, unos 20 segundos).</small>
      </div>

      <div class="field"><label for="peTitleInput">3. Título</label>
        <input id="peTitleInput" name="title" required maxlength="140" value="${attr(p.title)}" placeholder="Por ejemplo: Almanaque TBO 1955"></div>

      <div class="field-row">
        <div class="field"><label for="peSection">Sección</label>
          <select id="peSection" name="section">${SECTIONS.map((s) =>
            `<option value="${attr(s.id)}" ${s.id === p.section ? "selected" : ""}>${escapeHTML(s.title)}</option>`).join("")}</select></div>
        <div class="field"><label for="peSeries">Colección o serie (opcional)</label>
          <input id="peSeries" name="series" maxlength="80" value="${attr(p.series)}" placeholder="Por ejemplo: Águila Negra"></div>
      </div>

      <div class="field-row three">
        <div class="field"><label for="pePrice">Precio en euros</label>
          <input id="pePrice" name="price" type="number" inputmode="decimal" min="0" step="0.01" required value="${p.price ?? 5}"></div>
        <div class="field"><label for="peStock">Unidades</label>
          <input id="peStock" name="stock" type="number" inputmode="numeric" min="0" step="1" required value="${p.stock ?? 1}"></div>
        <div class="field"><label for="peYear">Año (opcional)</label>
          <input id="peYear" name="year" type="number" inputmode="numeric" min="1800" max="2100" value="${p.year || ""}"></div>
      </div>

      <div class="field"><label for="peCodigo">Código de referencia</label>
        <input id="peCodigo" name="codigo" maxlength="10" value="${attr(p.codigo || "")}" placeholder="Se pone solo al guardar (por ejemplo: AL01-21)" autocapitalize="characters" style="text-transform: uppercase">
        <small>Dos letras, dos números, un guion y dos números. Por ejemplo: <strong>AL01-05</strong>. Déjalo como está si no quieres cambiarlo.</small></div>

      <div class="field-row">
        <div class="field"><label for="peMedidas">Medidas</label>
          <input id="peMedidas" name="medidas" maxlength="40" value="${attr(p.medidas || "16 × 22 cm")}" placeholder="Por ejemplo: 16 × 22 cm"></div>
        <div class="field"><label for="peOrient">Vertical u horizontal</label>
          <select id="peOrient" name="orientacion">
            <option value="vertical" ${(p.orientacion || (SECTIONS.find((s) => s.id === p.section)?.shape === "horizontal" ? "horizontal" : "vertical")) === "vertical" ? "selected" : ""}>Vertical (más alto que ancho)</option>
            <option value="horizontal" ${(p.orientacion || (SECTIONS.find((s) => s.id === p.section)?.shape === "horizontal" ? "horizontal" : "vertical")) === "horizontal" ? "selected" : ""}>Horizontal (más ancho que alto)</option>
          </select></div>
      </div>

      <div class="field"><label for="peShort">Frase corta (sale en la tarjeta)</label>
        <input id="peShort" name="short" maxlength="300" value="${attr(p.short)}"></div>
      <div class="field"><label for="peLong">Descripción completa (sale en la ficha)</label>
        <textarea id="peLong" name="long" rows="4" maxlength="3000">${escapeHTML(p.long || "")}</textarea></div>

      <p class="form-error" id="peError" role="alert"></p>
      <p class="upload-progress" id="peProgress" hidden></p>
      <button type="submit" class="btn btn-primary btn-lg btn-block">💾 Guardar producto</button>`;
    form.dataset.id = id || "";

    const showUrl = (input, prevId) => input.addEventListener("change", () => {
      const v = input.value.trim(); if (!/^https?:\/\//.test(v)) return;
      const prev = $(prevId); prev.src = v; prev.hidden = false;
    });
    showUrl(form.photoUrl, "#pePreview"); showUrl(form.photo2Url, "#pePreview2");

    form.photo.addEventListener("change", () => {
      const f = form.photo.files[0];
      if (!f) return;
      const prev = $("#pePreview");
      prev.src = URL.createObjectURL(f); prev.hidden = false;
    });
    form.photo2.addEventListener("change", () => {
      const f = form.photo2.files[0];
      if (!f) return;
      const prev = $("#pePreview2");
      prev.src = URL.createObjectURL(f); prev.hidden = false;
    });
    form.videoFile.addEventListener("change", () => {
      const f = form.videoFile.files[0];
      if (f) $("#peVideoName").textContent = `🎬 ${f.name} (${Math.max(1, Math.round(f.size / 1048576))} MB)`;
    });
    $("#productEditDialog").showModal();
  }

  $("#productEditForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const err = $("#peError"), prog = $("#peProgress");
    const btn = form.querySelector("button[type=submit]");
    err.textContent = "";
    const id = form.dataset.id;
    const old = id ? byId(id) : null;
    const photo = form.photo.files[0];
    const photo2 = form.photo2.files[0];
    const video = form.videoFile.files[0];
    const photoUrl = form.photoUrl.value.trim();
    const photo2Url = form.photo2Url.value.trim();

    if (!form.title.value.trim()) { err.textContent = "Escribe un título."; return; }
    // código de referencia: AL01-05 (si se deja vacío, se pone solo)
    let codigo = form.codigo.value.toUpperCase().replace(/\s+/g, "").replace(/[–—_]/g, "-");
    if (/^[A-Z]{2}\d{4}$/.test(codigo)) codigo = codigo.slice(0, 4) + "-" + codigo.slice(4);
    if (codigo && !/^[A-Z]{2}\d{2}-\d{2}$/.test(codigo)) { err.textContent = "El código debe ser así: dos letras, dos números, un guion y dos números. Por ejemplo: AL01-05."; form.codigo.focus(); return; }
    if (codigo && PRODUCTS.some((x) => x.id !== id && x.codigo === codigo)) { err.textContent = `El código ${codigo} ya lo tiene otro tebeo. Pon otro distinto.`; form.codigo.focus(); return; }
    if (!old && !photo && !photoUrl) { err.textContent = "Añade la foto de portada (un archivo o un enlace)."; return; }
    if (video && video.size > 24 * 1048576) { err.textContent = "El vídeo es demasiado grande (máximo 24 MB)."; return; }

    btn.disabled = true;
    try {
      let img = old?.img || "";
      let img2 = form.removePhoto2?.checked ? "" : (old?.img2 || "");
      let videoUrl = form.removeVideo?.checked ? "" : (old?.video || "");
      if (photo) {
        prog.hidden = false; prog.textContent = "Subiendo foto…";
        img = await upload(photo, (n) => prog.textContent = `Subiendo foto… ${n} %`);
      } else if (photoUrl) {
        prog.hidden = false; prog.textContent = "Copiando la foto del enlace…";
        img = await uploadFromUrl(photoUrl);
      }
      if (photo2) {
        prog.hidden = false; prog.textContent = "Subiendo foto del interior…";
        img2 = await upload(photo2, (n) => prog.textContent = `Subiendo foto del interior… ${n} %`);
      } else if (photo2Url) {
        prog.hidden = false; prog.textContent = "Copiando la foto del interior del enlace…";
        img2 = await uploadFromUrl(photo2Url);
      }
      if (video) {
        prog.hidden = false; prog.textContent = "Subiendo vídeo…";
        videoUrl = await upload(video, (n) => prog.textContent = `Subiendo vídeo… ${n} %`);
      }
      prog.textContent = "Guardando…";
      const data = {
        id: id || `${slug(form.title.value)}-${Date.now().toString(36)}`,
        codigo: codigo || old?.codigo,   // el código (AL01-01…) solo cambia si se cambia a mano
        section: form.section.value,
        title: form.title.value.trim(),
        series: form.series.value.trim() || undefined,
        year: Number(form.year.value) || undefined,
        price: Number(form.price.value) || 0,
        stock: Math.max(0, Math.floor(Number(form.stock.value) || 0)),
        medidas: form.medidas.value.trim() || undefined,
        orientacion: form.orientacion.value,
        short: form.short.value.trim(),
        long: form.long.value.trim() || form.short.value.trim(),
        img, img2: img2 || undefined, video: videoUrl || undefined
      };
      if (old) PRODUCTS[PRODUCTS.indexOf(old)] = data; else PRODUCTS.push(data);
      await saveCatalog(old ? "✓ Cambios guardados" : "✓ Producto añadido");
      $("#productEditDialog").close();
      if (!old) document.getElementById(data.section)?.scrollIntoView({ behavior: "smooth" });
    } catch (ex) {
      err.textContent = ex.message;
      PRODUCTS = PRODUCTS.filter((p) => p); // por si algo quedó a medias
    } finally {
      btn.disabled = false; prog.hidden = true;
    }
  });

  // ---------- Formulario de sección ----------
  function openSectionForm(id) {
    const s = id ? SECTIONS.find((x) => x.id === id) : { group: "extra", shape: "vertical" };
    const form = $("#sectionEditForm");
    form.innerHTML = `
      <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
      <h2 id="seTitle">${id ? "Editar sección" : "Nueva sección"}</h2>
      <div class="field"><label for="seName">Nombre</label>
        <input id="seName" name="title" required maxlength="80" value="${attr(s.title)}" placeholder="Por ejemplo: Láminas"></div>
      <div class="field"><label for="seMenu">Nombre corto para el menú de arriba (opcional)</label>
        <input id="seMenu" name="menu" maxlength="30" value="${attr(s.menu)}" placeholder="Por ejemplo: Láminas"></div>
      <div class="field"><label for="seDesc">Frase de la sección</label>
        <input id="seDesc" name="desc" maxlength="300" value="${attr(s.desc)}" placeholder="Por ejemplo: Láminas originales dibujadas a mano."></div>
      <div class="field"><label for="seGroup">Dónde aparece</label>
        <select id="seGroup" name="group">${GROUPS.map((g) =>
          `<option value="${g.id}" ${g.id === s.group ? "selected" : ""}>${escapeHTML(g.title)}</option>`).join("")}</select></div>
      <div class="field"><label for="seShape">Forma de las fotos</label>
        <select id="seShape" name="shape">
          <option value="vertical" ${s.shape !== "horizontal" ? "selected" : ""}>Verticales (como un almanaque)</option>
          <option value="horizontal" ${s.shape === "horizontal" ? "selected" : ""}>Apaisadas (más anchas que altas)</option>
        </select></div>
      <p class="form-error" id="seError" role="alert"></p>
      <button type="submit" class="btn btn-primary btn-lg btn-block">💾 Guardar sección</button>`;
    form.dataset.id = id || "";
    $("#sectionEditDialog").showModal();
  }

  $("#sectionEditForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const id = form.dataset.id;
    const data = {
      id: id || `${slug(form.title.value)}-${Date.now().toString(36)}`,
      title: form.title.value.trim(), menu: form.menu.value.trim() || undefined, desc: form.desc.value.trim(),
      group: form.group.value, shape: form.shape.value
    };
    if (!data.title) { $("#seError").textContent = "Escribe un nombre."; return; }
    const before = SECTIONS.slice();
    if (id) SECTIONS = SECTIONS.map((s) => s.id === id ? data : s); else SECTIONS.push(data);
    try {
      await saveCatalog(id ? "✓ Sección guardada" : "✓ Sección creada");
      $("#sectionEditDialog").close();
      document.getElementById(data.id)?.scrollIntoView({ behavior: "smooth" });
    } catch (ex) { SECTIONS = before; $("#seError").textContent = ex.message; }
  });

  // ---------- Formulario de textos (portada, pie, títulos de bloque) ----------
  const TEXT_FORMS = {
    hero: { title: "Textos de la portada", fields: [
      ["heroTitle", "Titular grande", true], ["heroSub", "Frase de debajo", false], ["stripHint", "Aviso bajo las portadas que pasan", false]] },
    footer: { title: "Contacto y textos del pie", fields: [
      ["contact", "Contacto (correo, teléfono, horario; una cosa por línea)", true], ["aboutText", "Frase bajo el nombre de la tienda", false]] }
  };
  function openTextsForm(kind) {
    const form = $("#textsEditForm");
    let title, fields, save;
    if (TEXT_FORMS[kind]) {
      ({ title } = TEXT_FORMS[kind]);
      fields = TEXT_FORMS[kind].fields.map(([k, label, multi]) => ({ k, label, multi, value: TEXTS[k] || "" }));
      save = (vals) => Object.assign(TEXTS, vals);
    } else {
      const g = GROUPS.find((x) => x.id === kind);
      title = `Título del bloque «${g.title}»`;
      fields = [{ k: "eyebrow", label: "Palabra pequeña de encima", value: g.eyebrow || "" },
                { k: "title", label: "Título", value: g.title || "" },
                { k: "desc", label: "Frase de debajo", value: g.desc || "" }];
      save = (vals) => Object.assign(g, vals);
    }
    form.innerHTML = `
      <button type="button" class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
      <h2 id="teTitle">${escapeHTML(title)}</h2>
      ${fields.map((f) => `<div class="field"><label for="te-${f.k}">${escapeHTML(f.label)}</label>
        ${f.multi ? `<textarea id="te-${f.k}" name="${f.k}" rows="3" maxlength="2000">${escapeHTML(f.value)}</textarea>`
                  : `<input id="te-${f.k}" name="${f.k}" maxlength="300" value="${attr(f.value)}">`}</div>`).join("")}
      <p class="form-error" id="teError" role="alert"></p>
      <button type="submit" class="btn btn-primary btn-lg btn-block">💾 Guardar textos</button>`;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const vals = Object.fromEntries(fields.map((f) => [f.k, form[f.k].value.trim()]));
      const before = JSON.stringify({ TEXTS, GROUPS });
      save(vals);
      try { await saveCatalog("✓ Textos guardados"); $("#textsEditDialog").close(); }
      catch (ex) {
        const b = JSON.parse(before); Object.assign(TEXTS, b.TEXTS); b.GROUPS.forEach((g, i) => Object.assign(GROUPS[i], g));
        $("#teError").textContent = ex.message;
      }
    };
    $("#textsEditDialog").showModal();
  }

  // Mueve un elemento de una lista una posición (antes o después)
  function moveIn(list, item, dir, sameGroup = () => true) {
    const i = list.indexOf(item);
    let j = i + dir;
    while (j >= 0 && j < list.length && !sameGroup(list[j])) j += dir;
    if (i < 0 || j < 0 || j >= list.length) return false;
    [list[i], list[j]] = [list[j], list[i]];
    return true;
  }

  // ---------- Botones del modo edición ----------
  document.addEventListener("click", async (e) => {
    const el = e.target.closest("button");
    if (!el || !isAdmin()) return;
    const d = el.dataset;
    if ("addProduct" in d) {
      if (!SECTIONS.length) return alert("Primero crea una sección.");
      return openProductForm(null, d.addProduct);
    }
    if (d.editProduct) return openProductForm(d.editProduct);
    if (d.editSection) return openSectionForm(d.editSection);
    if (d.editTexts) return openTextsForm(d.editTexts);
    if (d.editGroup) return openTextsForm(d.editGroup);
    if (d.moveProduct) {
      const p = byId(d.moveProduct);
      const before = PRODUCTS.slice();
      if (!p || !moveIn(PRODUCTS, p, Number(d.dir), (x) => x.section === p.section)) return toast("Ya está en el extremo");
      try { await saveCatalog("✓ Cambiado de sitio"); } catch (ex) { PRODUCTS = before; renderAll(); alert(ex.message); }
      return;
    }
    if (d.moveSection) {
      const s = SECTIONS.find((x) => x.id === d.moveSection);
      const before = SECTIONS.slice();
      if (!s || !moveIn(SECTIONS, s, Number(d.dir), (x) => x.group === s.group)) return toast("Ya está en el extremo");
      try { await saveCatalog("✓ Sección cambiada de sitio"); document.getElementById(s.id)?.scrollIntoView({ block: "center" }); }
      catch (ex) { SECTIONS = before; renderAll(); alert(ex.message); }
      return;
    }
    if (el.id === "addSection") return openSectionForm(null);

    if (d.deleteProduct) {
      const p = byId(d.deleteProduct);
      if (!p || !confirm(`¿Borrar «${p.title}»?\n\nDejará de verse en la tienda.`)) return;
      const before = PRODUCTS.slice();
      PRODUCTS = PRODUCTS.filter((x) => x !== p);
      delete cart[p.id]; saveCart();
      try { await saveCatalog("🗑 Producto borrado"); }
      catch (ex) { PRODUCTS = before; renderAll(); alert(ex.message); }
    }
    if (d.deleteSection) {
      const s = SECTIONS.find((x) => x.id === d.deleteSection);
      if (!s || !confirm(`¿Borrar la sección «${s.title}»?`)) return;
      const before = SECTIONS.slice();
      SECTIONS = SECTIONS.filter((x) => x !== s);
      try { await saveCatalog("🗑 Sección borrada"); }
      catch (ex) { SECTIONS = before; renderAll(); alert(ex.message); }
    }
  });
})();
