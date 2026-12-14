# reediciones.com

Tienda web de tebeos clásicos: reediciones facsímil de los años 40 y 50 y cómics originales.
Está pensada para que la usen sobre todo **personas mayores**: letra grande, botones grandes y pasos muy claros.

---

## Ahora mismo: página de «Muy pronto»

Mientras se prepara la tienda, quien entra en la web ve **solo una página de «Muy pronto»** (`index.html`). **No se puede comprar nada.** La página tiene:
- El titular **«Estamos preparando algo muy especial»**.
- Un **escenario animado** con escenas que entran y salen con movimiento exponencial (estilo motion graphics): portadas que vuelan con la estrella «¡MUY PRONTO!», un abuelo y una abuela leyendo tebeos, y una rejilla de portadas.
- La **«imprenta trabajando»**: frases que van cambiando («Entintando las planchas…», «Grapando los almanaques…») con su barra de progreso.
- El botón **«Avisar a un amigo por WhatsApp»**.
- Una tira de portadas **solo para mirar**, sin precios.
- Abajo del todo, el botón **«Editar»**.

**La tienda sigue preparada, pero escondida** (`tienda.html`). Solo la ve quien pulsa «Editar» y pone la contraseña; allí puedes seguir añadiendo productos y fotos. Si otra persona intenta abrir `/tienda`, vuelve a la página de «Muy pronto». Las portadas que subes en la tienda también salen en la animación.

**Para abrir la tienda al público:** en `functions/_middleware.js` cambia `TIENDA_ABIERTA = false` por `true` y pon la tienda como portada (renombra `tienda.html` a `index.html`). O pídelo y se hace en un momento.

Archivos de la página «Muy pronto»: `index.html`, `proximamente.css` (aspecto y animaciones) y `proximamente.js` (escenas, frases y entrada para editar).

---

## Qué hay en la tienda (escondida de momento)

De arriba abajo:

1. **Cabecera**: el menú, con letra grande, y el **carrito**. En móviles, tablets y portátiles pequeños, el menú se abre con el botón **«☰ Menú»**.
2. **Portada** (dos tercios de la primera pantalla): el titular y **una tarjeta grande por tipo de tebeo** (Almanaques, Colecciones, Historias independientes, Cómics originales y las que añadas). Al pulsar una, la página baja a esa sección.
3. **Tira de portadas** (el tercio de abajo): varias portadas en fila que van pasando despacio, cada una con su precio. Al pulsar una se abre su ficha para comprarla. Se para al pasar el ratón por encima y tiene un botón de **Pausa**.
4. **Reediciones**
   - Almanaques
   - Colecciones (Águila Negra, Los Tres Mosqueteros, El misterioso Doctor Satán)
   - Historias independientes *(de momento «Próximamente»)*
5. **Cómics originales**
   - Chito *(de momento «Próximamente»)*
   - Otros *(de momento «Próximamente»)*
6. **Cómo comprar** (3 pasos) y **Preguntas frecuentes**.
7. **Pie** con el contacto, los enlaces legales y el botón **«Editar»**.

Al pulsar un tebeo se abre su **ficha**, con la foto en grande y el botón de compra.

### El carrito

- Al pulsar **«Añadir al carrito»**, el botón cambia a **− 1 +** para elegir la cantidad.
- El carrito está arriba a la derecha y muestra cuántos tebeos llevas.
- Muestra el total y cuánto falta para el **envío gratis (desde 40 €)**.
- **Finalizar compra** pide la dirección, el tipo de envío y la forma de pago. No hace falta registrarse.
- El carrito se guarda aunque se cierre la página.

---

## Modo edición: cambiar la tienda desde la propia web

Abajo del todo de la página hay un botón discreto **«Editar»**. Al pulsarlo pide la **contraseña de edición** y te lleva a la tienda.

Con la contraseña correcta se entra en el **modo edición**. Abajo aparece una barra negra con **«＋ Añadir producto»**, **«＋ Nueva sección»** y **«Salir»**.

- **Añadir un producto** (tebeo, lámina, cómic…): foto (desde el móvil se puede hacer en el momento), vídeo si quieres, título, sección, precio, unidades, año y descripción. Pulsa **«💾 Guardar»** y ya está en la tienda.
- **Cambiar o borrar** un producto: cada tarjeta tiene sus botones **«✏️ Editar»** y **«🗑 Borrar»**.
- **Secciones**: con **«＋ Nueva sección»** creas una nueva, por ejemplo «Láminas». Cada sección tiene los botones **«＋ Añadir aquí»** y **«✏️ Sección»**. Una sección solo se puede borrar cuando está vacía.
- Todo se guarda al momento en internet y lo ven todos los visitantes. No hace falta tocar archivos.
- La sesión dura 12 horas. Cuando acabes, pulsa **«Salir»**.

Más cosas útiles:

- **Contraseña:** no está escrita en ningún archivo, porque el código es público. Se guarda solo en Cloudflare como secreto `ADMIN_PASSWORD`. Al comprobarla no importan las mayúsculas ni los acentos. Para cambiarla, ve a Cloudflare › tu proyecto › **Settings › Variables and Secrets**.
- **Copias de seguridad:** cada vez que se guarda, Cloudflare guarda también una copia, que dura 90 días. Si algo se borra por error, se puede recuperar.
- **Límites:** fotos de hasta 15 MB (la web las reduce sola antes de subirlas) y vídeos de hasta 95 MB, que equivale a un vídeo corto de móvil.
- **Solo funciona en la web publicada en Cloudflare.** Si abres `index.html` desde tu ordenador, se ve la tienda pero no se puede editar.
- **Importante:** la primera vez que guardas algo desde la web, el catálogo pasa a vivir en Cloudflare. Desde entonces, los productos se cambian **desde la web**; cambiar la lista `PRODUCTS` de `app.js` ya no tiene efecto.

---

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | La página de «Muy pronto», con la vista previa para WhatsApp. |
| `tienda.html` | La tienda (escondida de momento): titular, secciones, preguntas y pie. |
| `styles.css` | El aspecto: colores, letra, tamaños y diseño en móvil. |
| `app.js` | El catálogo de partida (secciones y productos), la tira de portadas y el carrito. |
| `admin.js` | El modo edición: entrar, añadir, cambiar, borrar y subir fotos y vídeos. |
| `functions/` | La parte que funciona en Cloudflare: comprueba la contraseña y guarda el catálogo, las fotos y los vídeos. |
| `img/` | Las fotos de partida de los tebeos y `compartir.jpg`, la imagen que sale al compartir. |

---

## Al compartir por WhatsApp

Al enviar el enlace por WhatsApp, Telegram o Facebook, sale una **tarjeta con imagen**: tres portadas, el titular y «5 € cada uno». La imagen es `img/compartir.jpg`, de 1200 × 630 píxeles; si la cambias, mantén ese tamaño. El título y la frase están al principio de `index.html`, en las líneas `og:title` y `og:description`.

WhatsApp guarda la vista previa durante un tiempo. Si cambias la imagen, la nueva puede tardar unos días en salir en enlaces que ya se habían enviado.

---

## Pantallas

La web se adapta sola a móviles, tablets, portátiles y pantallas grandes. Se ha revisado en estos tamaños: móvil de 375 y 414 px, tablet de 768 px, portátiles de 1024, 1280 y 1366 px, y pantallas de 1440 y 1920 px.

## Cómo ver la página en tu ordenador

Haz **doble clic en `index.html`** (página de «Muy pronto») o en `tienda.html` (la tienda) y se abrirá en el navegador. No hace falta instalar nada.

---

## Cambios habituales

Lo más cómodo es el **modo edición** (ver arriba). Lo de esta sección es para cambiar archivos a mano; casi todo está al **principio de `app.js`**.

### Cambiar un precio o el stock
Busca el tebeo en la lista `PRODUCTS`. Por defecto, todos valen **5 €** y tienen **10 unidades**. Esos valores salen de esta línea:

```js
].map((p) => ({ price: 5, stock: 10, ...p }));
```

- Para cambiar **todos** los tebeos a la vez, cambia esos números.
- Para cambiar **un solo** tebeo, añade a ese tebeo `price` o `stock`, por ejemplo:

```js
{ id: "alm-safari-1954", price: 6, stock: 2, section: "almanaques", ... },
```

Con **3 unidades o menos** aparece el aviso «¡Solo quedan…!». Con **0** aparece «Agotado».

### Añadir un tebeo nuevo
1. Guarda la foto en la carpeta `img/`, con un nombre sin espacios ni acentos, por ejemplo `img/almanaque-chito-1956.jpg`.
2. Añade una entrada a `PRODUCTS` en `app.js`:

```js
{ id: "alm-chito-1956", section: "chito", year: 1956,
  title: "Almanaque Chito 1956", img: "img/almanaque-chito-1956.jpg",
  short: "Frase corta que sale en la tarjeta.",
  long: "Descripción completa que sale en la ficha." },
```

El campo `section` indica dónde aparece el tebeo:

| `section` | Sección de la página |
|---|---|
| `almanaques` | Reediciones › Almanaques |
| `colecciones` | Reediciones › Colecciones (añade también `series: "Nombre de la serie"`) |
| `historias` | Reediciones › Historias independientes |
| `chito` | Cómics originales › Chito |
| `otros` | Cómics originales › Otros |

Si una sección no tiene ningún tebeo, muestra «Próximamente» automáticamente.

### Cambiar los tebeos de la tira que pasa
La tira muestra **todos los productos que tienen foto**, primero los más nuevos. Al añadir uno desde el modo edición, aparece solo en la tira.
- En `app.js`, `STRIP = { secondsPerCover: 4 }` controla la velocidad: con un número más alto, la tira va más despacio.

### Las tarjetas de tipos de arriba
Se crean solas: una por cada sección, con sus portadas, cuántos productos tiene y el precio. Todas las secciones de «Cómics originales» se juntan en una sola tarjeta. En el móvil, las secciones vacías no salen arriba, para que no estorben.

### Cambiar el envío
En `app.js`:
- `FREE_SHIPPING_FROM = 40` es el importe a partir del cual el envío es gratis.
- `SHIPPING` tiene los precios del envío estándar (3,95 €) y del urgente (6,95 €).

### Cambiar textos, contacto o preguntas
En `index.html`. El contacto está al final, en el pie de página (`<footer>`).

---

## Dónde está publicada

- **GitHub** (copia de seguridad y todo el historial de cambios): https://github.com/laminasdedibujo/reediciones
- **Cloudflare** (la web en internet): *pendiente de publicar.*

### Publicar en Cloudflare (una sola vez)

1. En **dash.cloudflare.com**, ve a **Workers & Pages › Create › Pages › Connect to Git** y elige el repositorio **reediciones**.
2. Configura la publicación:
   - Production branch: `main`
   - Framework preset: **None**
   - Build command: **vacío**
   - Build output directory: **vacío**
3. Pulsa **Save and Deploy**.
4. Para el modo edición, crea dos almacenes:
   - **Storage & Databases › KV › Create**: llámalo `reediciones-datos`.
   - **R2 › Create bucket**: llámalo `reediciones-fotos`.
5. En el proyecto, ve a **Settings › Bindings** y añade:
   - un **KV namespace** con el nombre `DATA`, conectado a `reediciones-datos`;
   - un **R2 bucket** con el nombre `MEDIA`, conectado a `reediciones-fotos`.
6. En **Settings › Variables and Secrets**, añade un **Secret** llamado `ADMIN_PASSWORD` y pon como valor la contraseña de edición.
7. Ve a **Deployments** y pulsa **Retry deployment** en el último despliegue, para que use todo lo anterior.

A partir de ahí, cada cambio que se sube a GitHub se publica solo.

---

## Pendiente antes de abrir la tienda al público

- [ ] **Conectar un pago real.** Ahora el pago es de demostración y **no cobra nada**. Opciones: Redsys (la pasarela de los bancos), Stripe, Bizum o PayPal.
- [ ] **Poner tu contacto real** en el pie: correo y teléfono.
- [ ] **Revisar el stock real** de cada tebeo; ahora todos tienen 10. Se puede hacer desde el modo edición.
- [ ] **Añadir tebeos** a Historias independientes, Chito y Otros.
- [ ] **Publicar en Cloudflare** (con KV, R2 y la contraseña) y, si quieres, conectar el dominio *reediciones.com*.
- [ ] Escribir las páginas de **aviso legal, privacidad y envíos y devoluciones**, que son obligatorias para vender en España.
- [ ] Revisar los **derechos de reedición** de los tebeos que se venden.
