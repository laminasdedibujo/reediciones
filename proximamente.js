/* =========================================================
   Página «Muy pronto»
   - Escenas que entran y salen (curvas exponenciales)
   - Frases de «la imprenta» que van cambiando
   - Tira de portadas solo para mirar (no se vende nada)
   - Botón «Editar» para entrar a preparar la tienda
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Portadas de partida; si la web está en Cloudflare se usan las del catálogo guardado
  let covers = [
    "almanaque-safari-1954", "almanaque-chispita-1957", "almanaque-pantera-negra-1960",
    "almanaque-duque-negro-1959", "aguila-negra-reina-muertos", "almanaque-pequeno-heroe-1958",
    "doctor-satan-1", "tres-mosqueteros-1", "almanaque-hombre-de-piedra-1953",
    "almanaque-pequeno-luchador-1955", "aguila-negra-caseron-siniestro", "doctor-satan-2", "tres-mosqueteros-4"
  ].map((n) => `img/${n}.jpg`);

  function fillCovers() {
    document.querySelectorAll("[data-cover]").forEach((img) => {
      img.src = covers[Number(img.dataset.cover) % covers.length];
    });
    const track = $("#peekTrack");
    const list = covers.concat(covers);   // duplicada para que la tira no tenga fin
    track.innerHTML = list.map((src, i) =>
      `<img src="${src}" alt="" loading="${i < 8 ? "eager" : "lazy"}" ${i >= covers.length ? 'aria-hidden="true"' : ""}>`).join("");
  }
  fillCovers();

  if (location.protocol !== "file:") {
    fetch("/api/catalog", { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((d) => {
      const imgs = (d?.products || []).map((p) => p.img).filter(Boolean);
      if (imgs.length >= 3) { covers = imgs; fillCovers(); }
    }).catch(() => {});
  }

  // ---------- Escenas ----------
  const scenes = [...document.querySelectorAll(".scene")];
  const bg = $("#stageBg");
  const HOLD = 4200, OUT = 1000;
  let i = 0;

  function show(n) {
    const s = scenes[n];
    bg.style.backgroundColor = s.dataset.color;
    bg.classList.remove("is-out"); void bg.offsetWidth; bg.classList.add("is-in");
    s.classList.remove("is-out"); void s.offsetWidth; s.classList.add("is-in");
  }
  function hide(n) {
    const s = scenes[n];
    s.classList.remove("is-in"); s.classList.add("is-out");
    bg.classList.remove("is-in"); bg.classList.add("is-out");
    setTimeout(() => s.classList.remove("is-out"), OUT + 300);
  }
  function loop() {
    show(i);
    if (reduced) return;
    setTimeout(() => {
      hide(i);
      setTimeout(() => { i = (i + 1) % scenes.length; loop(); }, OUT);
    }, HOLD);
  }
  setTimeout(loop, reduced ? 0 : 500);

  // ---------- La imprenta trabajando ----------
  const phrases = [
    "Entintando las planchas…",
    "Eligiendo las mejores portadas…",
    "Grapando los almanaques…",
    "Ordenando el quiosco…",
    "Quitando el polvo a las aventuras…",
    "¡Ya casi está!"
  ];
  const lines = $("#pressLines"), fill = $("#pressFill");
  lines.innerHTML = phrases.map((p) => `<span>${p}</span>`).join("");
  const spans = [...lines.children];
  let k = 0;
  function nextPhrase() {
    spans.forEach((s) => s.classList.remove("is-out"));
    const prev = spans[(k + spans.length - 1) % spans.length];
    if (k > 0 || prev.classList.contains("is-in")) { prev.classList.remove("is-in"); prev.classList.add("is-out"); }
    spans[k].classList.add("is-in");
    // la barra se llena con curva exponencial y vuelve a empezar
    fill.style.transition = "none"; fill.style.width = "4%"; void fill.offsetWidth;
    fill.style.transition = "width 2.6s cubic-bezier(.87,0,.13,1)";
    fill.style.width = k === spans.length - 1 ? "100%" : `${55 + Math.round(Math.random() * 38)}%`;
    k = (k + 1) % spans.length;
  }
  setTimeout(() => { nextPhrase(); if (!reduced) setInterval(nextPhrase, 3000); }, 900);

  // ---------- Compartir por WhatsApp ----------
  const url = location.protocol === "file:" ? "" : location.origin + "/";
  const text = `📚 ¡Mira! Muy pronto vuelven los tebeos de siempre, como recién salidos del quiosco. ${url}`.trim();
  $("#shareBtn").href = `https://wa.me/?text=${encodeURIComponent(text)}`;

  // ---------- Entrar a editar (solo la dueña o el dueño) ----------
  const dialog = $("#loginDialog");
  $("#editLogin").addEventListener("click", async () => {
    if (location.protocol === "file:") {
      location.href = "tienda.html";   // en el ordenador se abre la tienda directamente
      return;
    }
    // si ya hay sesión abierta, directo a la tienda
    const s = await fetch("/api/session").then((r) => r.json()).catch(() => ({}));
    if (s.admin) { location.href = "/tienda"; return; }
    $("#loginError").textContent = ""; $("#loginForm").reset();
    dialog.showModal(); $("#loginPassword").focus();
  });
  $("#loginClose").addEventListener("click", () => dialog.close());
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector(".login-btn");
    btn.disabled = true; btn.textContent = "Comprobando…";
    try {
      const res = await fetch("/api/login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ password: $("#loginPassword").value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se ha podido entrar");
      location.href = "/tienda";
    } catch (err) {
      $("#loginError").textContent = err.message;
      btn.disabled = false; btn.textContent = "Entrar";
    }
  });
})();
