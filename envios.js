/* Página «Envíos y devoluciones»: ficha para avisar de una devolución.
   El aviso se guarda y sale en el panel de ventas (reediciones.com/ventas). */
(() => {
  const $ = (s) => document.querySelector(s);
  const form = $("#devForm");

  $("#devAbrir").addEventListener("click", () => {
    form.hidden = false; $("#devOk").hidden = true;
    $("#devAbrir").setAttribute("aria-expanded", "true");
    $("#devAbrir").hidden = true;
    $("#devNombre").focus();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#devError");
    const btn = form.querySelector("button[type=submit]");
    const datos = Object.fromEntries(new FormData(form));
    err.textContent = "";
    if (!datos.nombre.trim()) { err.textContent = "Escribe tu nombre."; $("#devNombre").focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email.trim())) { err.textContent = "Escribe bien tu correo electrónico."; $("#devEmail").focus(); return; }
    if (!datos.que.trim()) { err.textContent = "Escribe qué tebeo devuelves."; $("#devQue").focus(); return; }
    btn.disabled = true; btn.textContent = "Enviando…";
    const res = await fetch("/api/devolucion", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos)
    }).catch(() => null);
    const data = await res?.json().catch(() => ({})) || {};
    btn.disabled = false; btn.textContent = "Enviar aviso";
    if (res?.ok) {
      form.hidden = true; $("#devOk").hidden = false;
      $("#devOk").scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      err.textContent = data.error || "No se ha podido enviar. Prueba otra vez o llámanos al 634 56 01 37.";
    }
  });
})();
