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
    // la tienda aún está cerrada al público: al salir se vuelve a la página de «Muy pronto»
    if (location.protocol !== "file:" && document.body.dataset.private === "true") setTimeout(() => location.href = "/", 900);
  });

  // al cargar, si la sesión sigue abierta, se entra directamente
  if (location.protocol !== "file:") {
    api("session").then((r) => r.ok ? r.json() : {}).then((d) => { if (d.admin) body.classList.add("is-admin"); }).catch(() => {});
  }

  // ---------- Guardar el catálogo ----------
  async function saveCatalog(message = "✓ Guardado") {
    const res = await api("catalog", {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ sections: SECTIONS, products: PRODUCTS })
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { setAdmin(false); throw new Error("La sesión ha caducado. Vuelve a pulsar «Editar» y pon la contraseña."); }
    if (!res.ok) throw new Error(data.error || "No se ha podido guardar");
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
        <label>Foto</label>
        <div class="upload-box">
          <img class="upload-preview" id="pePreview" src="${attr(p.img)}" alt="" ${p.img ? "" : "hidden"}>
          <label class="btn btn-buy upload-btn">📷 ${p.img ? "Cambiar foto" : "Hacer o elegir foto"}
            <input type="file" name="photo" accept="image/*" hidden></label>
        </div>
        <small>Desde el móvil puedes hacer la foto en el momento.</small>
      </div>

      <div class="field">
        <label>Foto del interior (opcional)</label>
        <div class="upload-box">
          <img class="upload-preview" id="pePreview2" src="${attr(p.img2)}" alt="" ${p.img2 ? "" : "hidden"}>
          <label class="btn btn-soft upload-btn">📷 ${p.img2 ? "Cambiar foto del interior" : "Añadir foto del interior"}
            <input type="file" name="photo2" accept="image/*" hidden></label>
          ${p.img2 ? '<label class="check"><input type="checkbox" name="removePhoto2"> Quitar foto del interior</label>' : ""}
        </div>
        <small>Una página de dentro del tebeo. En la ficha se va alternando con la portada.</small>
      </div>

      <div class="field">
        <label>Vídeo (opcional)</label>
        <div class="upload-box">
          <span id="peVideoName">${p.video ? "✓ Tiene vídeo" : "Sin vídeo"}</span>
          <label class="btn btn-soft upload-btn">🎬 ${p.video ? "Cambiar vídeo" : "Añadir vídeo"}
            <input type="file" name="videoFile" accept="video/*" hidden></label>
          ${p.video ? '<label class="check"><input type="checkbox" name="removeVideo"> Quitar vídeo</label>' : ""}
        </div>
        <small>Máximo 95 MB (un vídeo corto de móvil, de menos de 1 minuto).</small>
      </div>

      <div class="field"><label for="peTitleInput">Título</label>
        <input id="peTitleInput" name="title" required maxlength="140" value="${attr(p.title)}" placeholder="Por ejemplo: Almanaque TBO 1955"></div>

      <div class="field-row">
        <div class="field"><label for="peSection">Sección</label>
          <select id="peSection" name="section">${SECTIONS.map((s) =>
            `<option value="${attr(s.id)}" ${s.id === p.section ? "selected" : ""}>${escapeHTML(s.title)}</option>`).join("")}</select></div>
        <div class="field"><label for="peSeries">Colección o serie (opcional)</label>
          <input id="peSeries" name="series" maxlength="80" value="${attr(p.series)}" placeholder="Por ejemplo: Águila Negra"></div>
      </div>

      <div class="field-row three">
        <div class="field"><label for="pePrice">Precio (€)</label>
          <input id="pePrice" name="price" type="number" inputmode="decimal" min="0" step="0.01" required value="${p.price ?? 5}"></div>
        <div class="field"><label for="peStock">Unidades</label>
          <input id="peStock" name="stock" type="number" inputmode="numeric" min="0" step="1" required value="${p.stock ?? 1}"></div>
        <div class="field"><label for="peYear">Año (opcional)</label>
          <input id="peYear" name="year" type="number" inputmode="numeric" min="1800" max="2100" value="${p.year || ""}"></div>
      </div>

      <div class="field"><label for="peShort">Frase corta (sale en la tarjeta)</label>
        <input id="peShort" name="short" maxlength="300" value="${attr(p.short)}"></div>
      <div class="field"><label for="peLong">Descripción completa (sale en la ficha)</label>
        <textarea id="peLong" name="long" rows="4" maxlength="3000">${escapeHTML(p.long || "")}</textarea></div>

      <p class="form-error" id="peError" role="alert"></p>
      <p class="upload-progress" id="peProgress" hidden></p>
      <button type="submit" class="btn btn-primary btn-lg btn-block">💾 Guardar</button>`;
    form.dataset.id = id || "";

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

    if (!form.title.value.trim()) { err.textContent = "Escribe un título."; return; }
    if (!old && !photo) { err.textContent = "Añade una foto del producto."; return; }
    if (video && video.size > 95 * 1048576) { err.textContent = "El vídeo es demasiado grande (máximo 95 MB)."; return; }

    btn.disabled = true;
    try {
      let img = old?.img || "";
      let img2 = form.removePhoto2?.checked ? "" : (old?.img2 || "");
      let videoUrl = form.removeVideo?.checked ? "" : (old?.video || "");
      if (photo) {
        prog.hidden = false; prog.textContent = "Subiendo foto…";
        img = await upload(photo, (n) => prog.textContent = `Subiendo foto… ${n} %`);
      }
      if (photo2) {
        prog.hidden = false; prog.textContent = "Subiendo foto del interior…";
        img2 = await upload(photo2, (n) => prog.textContent = `Subiendo foto del interior… ${n} %`);
      }
      if (video) {
        prog.hidden = false; prog.textContent = "Subiendo vídeo…";
        videoUrl = await upload(video, (n) => prog.textContent = `Subiendo vídeo… ${n} %`);
      }
      prog.textContent = "Guardando…";
      const data = {
        id: id || `${slug(form.title.value)}-${Date.now().toString(36)}`,
        section: form.section.value,
        title: form.title.value.trim(),
        series: form.series.value.trim() || undefined,
        year: Number(form.year.value) || undefined,
        price: Number(form.price.value) || 0,
        stock: Math.max(0, Math.floor(Number(form.stock.value) || 0)),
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
      <button type="submit" class="btn btn-primary btn-lg btn-block">💾 Guardar</button>`;
    form.dataset.id = id || "";
    $("#sectionEditDialog").showModal();
  }

  $("#sectionEditForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const id = form.dataset.id;
    const data = {
      id: id || `${slug(form.title.value)}-${Date.now().toString(36)}`,
      title: form.title.value.trim(), desc: form.desc.value.trim(),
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
