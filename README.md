# reediciones.com

Tienda web de tebeos clásicos: reediciones facsímil de los años 40 y 50 y cómics infantiles.
Está pensada para que la usen sobre todo **personas mayores**: letra grande, botones grandes y pasos muy claros.

---

## Editar la web desde la propia web

Entra en **reediciones.com/#editar** (o «✏️ Editar la web», abajo del todo) y pon la contraseña de edición.
Se pueden añadir, cambiar, mover y borrar productos y secciones, subir fotos (archivo o enlace) y cambiar los textos.
Guía paso a paso, también para un asistente de IA en Chrome: [COMO-EDITAR.md](COMO-EDITAR.md).

- Lo editado se guarda en Cloudflare (KV `DATA`): catálogo, textos y fotos (sin R2, hasta 24 MB por archivo).
- Copia en GitHub (opcional): con el secreto `GITHUB_TOKEN` en Cloudflare, cada cambio se copia en la rama `copia-web` (ver [functions/_lib/github.js](functions/_lib/github.js)).
- La antigua portada de «Muy pronto» está guardada en [proximamente.html](proximamente.html) por si se quiere volver a usar.

## Ahora mismo

**La tienda es la página principal** (`index.html`), abierta a todo el mundo (desde el 14-12-2026). La antigua página de «Muy pronto» se quitó; si algún día hace falta, está en el historial de GitHub. Las direcciones antiguas (`/tienda`) llevan a la portada.

El pago con tarjeta funcionará cuando la web esté publicada en Cloudflare y tenga la clave de Stripe (ver «Cobrar con Stripe»).

---

## Qué hay en la tienda

De arriba abajo:

1. **Cabecera**: el menú, con letra grande, y el **carrito**. En móviles, tablets y portátiles pequeños, el menú se abre con el botón **«☰ Menú»**.
2. **Portada** (dos tercios de la primera pantalla): el titular y **una tarjeta grande por tipo de tebeo** (Almanaques, Colecciones, Aventuras completas, Cómics infantiles y las que añadas). Al pulsar una, la página baja a esa sección.
3. **Tira de portadas** (el tercio de abajo): varias portadas en fila que van pasando despacio, cada una con su precio. Al pulsar una se abre su ficha para comprarla. Se para al pasar el ratón por encima y tiene un botón de **Pausa**.
4. **Reediciones**: Almanaques, Colecciones e Aventuras completas.
5. **Cómics infantiles**: Tebeos infantiles de la época (10 cuadernillos a 3 €, 5 unidades, portada e interior; fotos en `img/infantiles/`).

   **Ahora hay 20 almanaques** (desde el 14-12-2026), todos a **8 €** y con **5 unidades**: Julio y Ricardo 1944 y 1946, El Pequeño Luchador 1950, 1952 y 1955, Jorge y Fernando 1950 y 1951, El Hombre de Piedra 1953 y 1956, Chispita 1953 y 1957, El As de Espadas 1955, El Espadachín Enmascarado 1956, Juan Centella 1956, Pantera Negra 1957 y 1960, El Pequeño Héroe 1958 y 1959, Puño de Hierro 1958 y Almanaques Unidos 1961 (Rayo de la Selva y Piel de Lobo). Sus fotos están en `img/almanaques/` (una de la portada y otra del interior de cada uno). El resto de secciones muestran «Próximamente» hasta que tengan tebeos.
6. **«Un adelanto de lo que llega…»**: una sola fila de portadas un poco inclinadas que pasan despacio. Al pulsar una se abre su ficha. Se para al pasar el ratón por encima.
7. **Cómo comprar** (3 pasos) y **Preguntas frecuentes**.
8. **Pie** con el contacto, los enlaces legales y el botón **«Editar»**.

Al pulsar un tebeo se abre su **ficha**, con la foto en grande y el botón de compra. Si el tebeo tiene **foto del interior**, la ficha va **alternando sola la portada y el interior cada 4 segundos**, con un fundido. Arriba hay dos botones grandes, **«Portada»** y **«Por dentro»**, para elegir una. En su tarjeta aparece la etiqueta «📖 Ver por dentro». (Los segundos se cambian en `app.js`, en `FLIP_SECONDS`.)

### El carrito

- Al pulsar **«Añadir al carrito»**, el botón cambia a **− 1 +** para elegir la cantidad.
- El carrito está arriba a la derecha y muestra cuántos tebeos llevas.
- Muestra el subtotal, el envío (7 €) y el total.
- **Finalizar compra** muestra el resumen, pide el **código postal** (solo España peninsular) y un botón amarillo **«Pagar de forma segura»** que lleva a la página de pago de **Stripe**. Allí el cliente pone su dirección, escribe su **cupón de descuento** si tiene, y paga. No hace falta registrarse.
- Al pagar vuelve a la tienda con un «¡Gracias!», y Stripe le manda un correo con el recibo.
- El carrito se guarda aunque se cierre la página.

---

## Modo edición: cambiar la tienda desde la propia web

Abajo del todo de la página hay un botón discreto **«Editar»**. Al pulsarlo pide la **contraseña de edición** y te lleva a la tienda.

Con la contraseña correcta se entra en el **modo edición**. Abajo aparece una barra negra con **«＋ Añadir producto»**, **«＋ Nueva sección»** y **«Salir»**.

- **Añadir un producto** (tebeo, lámina, cómic…): foto de la **portada** (desde el móvil se puede hacer en el momento), una **foto del interior** si quieres, vídeo si quieres, título, sección, precio, unidades, año y descripción. Pulsa **«💾 Guardar»** y ya está en la tienda.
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
| `index.html` | La tienda: titular, secciones, preguntas, pie y la vista previa para WhatsApp. |
| `styles.css` | El aspecto: colores, letra, tamaños y diseño en móvil. |
| `app.js` | El catálogo de partida (secciones y productos), la tira de portadas y el carrito. |
| `admin.js` | El modo edición: entrar, añadir, cambiar, borrar y subir fotos y vídeos. |
| `functions/` | La parte que funciona en Cloudflare: comprueba la contraseña y guarda el catálogo, las fotos y los vídeos. |
| `functions/_lib/stripe.js` | El cobro con Stripe: calcula precios y envío, abre la página de pago y descuenta el stock al pagar. |
| `img/` | Las fotos de partida de los tebeos y `compartir.jpg`, la imagen que sale al compartir. |

---

## Al compartir por WhatsApp

Al enviar el enlace por WhatsApp, Telegram o Facebook, sale una **tarjeta con imagen**: tres portadas, el titular y «Almanaques a 8 €». La imagen es `img/compartir.jpg`, de 1200 × 630 píxeles; si la cambias, mantén ese tamaño. El título y la frase están al principio de `index.html`, en las líneas `og:title` y `og:description`.

WhatsApp guarda la vista previa durante un tiempo. Si cambias la imagen, la nueva puede tardar unos días en salir en enlaces que ya se habían enviado.

---

## Pantallas

La web se adapta sola a móviles, tablets, portátiles y pantallas grandes. Se ha revisado en estos tamaños: móvil de 375 y 414 px, tablet de 768 px, portátiles de 1024, 1280 y 1366 px, y pantallas de 1440 y 1920 px.

## Cómo ver la página en tu ordenador

Haz **doble clic en `index.html`** y se abrirá la tienda en el navegador. No hace falta instalar nada.

---

## Cambios habituales

Lo más cómodo es el **modo edición** (ver arriba). Lo de esta sección es para cambiar archivos a mano; casi todo está al **principio de `app.js`**.

### Añadir tebeos, cambiar precios o stock
Todo se hace **desde el modo edición de la web** (botón «Editar» abajo del todo): cada tebeo tiene su foto de portada, su foto del interior (opcional), su precio y sus unidades. No hace falta tocar `app.js`.

Los 20 almanaques de partida están escritos en `app.js` (lista `PRODUCTS`) y en `functions/_lib/catalogo-inicial.js` (la copia que usa el cobro). **La primera vez que guardes algo desde el modo edición, el catálogo pasa a vivir en Cloudflare** y desde entonces solo se cambia desde la web.

Con **3 unidades o menos** aparece el aviso «¡Solo quedan…!». Con **0** aparece «Agotado». Cuando alguien paga con Stripe, las unidades bajan solas.

### Cambiar los tebeos de la tira que pasa
La tira muestra **todos los productos que tienen foto**, primero los más nuevos. Al añadir uno desde el modo edición, aparece solo en la tira.
- En `app.js`, `STRIP = { secondsPerCover: 4 }` controla la velocidad: con un número más alto, la tira va más despacio.

### Las tarjetas de tipos de arriba
Se crean solas: una por cada sección, con sus portadas, cuántos productos tiene y el precio. Todas las secciones de «Cómics infantiles» se juntan en una sola tarjeta. En el móvil, las secciones vacías no salen arriba, para que no estorben.

### Cambiar el envío

El envío está en dos sitios, y hay que cambiar los dos:
- `app.js` (lo que ve el cliente en el carrito): `SHIPPING_COST`.
- `functions/_lib/stripe.js` (lo que de verdad se cobra): `SHIPPING`.

Ahora: **envío estándar de 7 € por pedido**, sin envío gratis y **solo a la España peninsular**. No se promete ningún plazo de entrega.
Antes de pagar, la web pide el código postal y no deja seguir si es de Baleares (07), Canarias (35 y 38), Ceuta (51) o Melilla (52). Stripe no permite limitar la dirección por provincias, así que si alguien escribe luego otra dirección en la página de pago, el pedido queda guardado con la marca «revisar» para que lo compruebes (y devuelvas el dinero si hace falta).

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

## Cobrar con Stripe

### Cómo funciona
- **Los precios de cada tebeo se ponen en el modo edición** de la web (cada uno puede tener su precio). **No hace falta crear los productos también en Stripe**: la web le dice a Stripe qué se compra y a qué precio en cada pedido.
- El precio **siempre lo calcula el servidor** con el catálogo guardado; nadie puede cambiarlo desde su navegador.
- No deja comprar más unidades de las que hay en stock. Cuando un pedido se paga, **el stock baja solo** (si está configurado el paso 4 de abajo).
- Los pedidos, los cobros, los recibos y los reembolsos se ven en **dashboard.stripe.com**. Stripe te avisa por correo de cada venta.
- Formas de pago: tarjeta, y Apple Pay y Google Pay si el cliente los tiene. Se activan o desactivan en Stripe, en **Configuración › Métodos de pago**.

### Cupones de descuento
Se crean en Stripe, no en la web:
1. En **dashboard.stripe.com**, ve a **Catálogo de productos › Cupones › Crear cupón**.
2. Elige **porcentaje** (por ejemplo, 10 %) o **importe fijo** (por ejemplo, 2 €), y la duración «Una vez».
3. Dentro del cupón, pulsa **Crear código promocional** y escribe el código que dirás a los clientes, por ejemplo `TEBEOS10`. Puedes limitar cuántas veces se usa, hasta qué fecha vale, o que sea solo para la primera compra.
4. Listo: el cliente lo escribe en la página de pago, en «Añadir código promocional».

Para quitar un cupón, desactiva su código promocional en Stripe.

### Conectar Stripe (una sola vez, después de publicar en Cloudflare)
1. Crea la cuenta en **stripe.com** y rellena los datos del negocio (**Activar pagos**): DNI o CIF, dirección, cuenta bancaria donde quieres recibir el dinero y el nombre que verán los clientes en el extracto (por ejemplo, `REEDICIONES`).
2. En Stripe, ve a **Desarrolladores › Claves de API** y copia la **clave secreta** (empieza por `sk_test_…` en modo de prueba o `sk_live_…` en real). **No la compartas con nadie, ni por chat ni por correo.**
3. En Cloudflare, dentro del proyecto: **Settings › Variables and Secrets › Add** → tipo **Secret**, nombre `STRIPE_SECRET_KEY`, y pega la clave.
4. Para que el stock baje solo al vender: en Stripe, **Desarrolladores › Webhooks › Añadir destino**:
   - Evento: `checkout.session.completed` (y, si quieres, `checkout.session.async_payment_succeeded`).
   - URL: `https://TU-DIRECCION/api/stripe-webhook` (por ejemplo `https://reediciones.pages.dev/api/stripe-webhook`).
   - Copia el **secreto de firma** (empieza por `whsec_…`) y guárdalo en Cloudflare como otro **Secret** llamado `STRIPE_WEBHOOK_SECRET`.
5. En Cloudflare, **Deployments › Retry deployment** para que use las claves.

**Primero en modo de prueba:** con la clave `sk_test_…` puedes comprar con la tarjeta de prueba `4242 4242 4242 4242` (cualquier fecha futura y cualquier CVC) sin que se cobre nada. Cuando todo vaya bien, cambia las dos claves por las de modo real (`sk_live_…` y el `whsec_…` del webhook en modo real).

Mientras no esté puesta la clave, el botón de pagar dice «El pago con tarjeta todavía no está activado» y no cobra nada.

---

## Pendiente antes de abrir la tienda al público

- [x] **Pago real con Stripe** preparado en la web, con cupones de descuento.
- [ ] **Crear la cuenta de Stripe y poner las claves en Cloudflare** (ver «Conectar Stripe»). Probar primero en modo de prueba.
- [ ] **Poner tu contacto real** en el pie: correo y teléfono.
- [ ] **Revisar el stock real** de cada tebeo; ahora todos tienen 10. Se puede hacer desde el modo edición.
- [ ] **Añadir tebeos** a Aventuras completas.
- [ ] **Publicar en Cloudflare** (con KV, R2 y la contraseña) y, si quieres, conectar el dominio *reediciones.com*.
- [ ] Escribir las páginas de **aviso legal, privacidad y envíos y devoluciones**, que son obligatorias para vender en España.
- [ ] Revisar los **derechos de reedición** de los tebeos que se venden.
