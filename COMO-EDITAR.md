# Cómo editar reediciones.com (guía para personas y para un asistente de IA en Chrome)

La web se edita desde la propia web. No hace falta tocar código ni GitHub:
lo que se guarda se ve al momento en reediciones.com y se copia solo.

## 1. Entrar en el modo edición
1. Abre **https://reediciones.com/#editar** (o baja hasta abajo del todo y pulsa **«✏️ Editar la web»**).
2. Escribe la contraseña de edición en la casilla **«Contraseña»** y pulsa **«Entrar»**.
   (La contraseña la sabe el dueño; no está escrita en ningún sitio público.)
3. Aparece abajo una **barra negra «✏️ Modo edición»** con los botones
   **«＋ Añadir producto»**, **«＋ Nueva sección»**, **«❓ Ayuda»** y **«Salir»**.

## 2. Añadir un tebeo (o cualquier producto)
1. Ve a la sección donde va (por ejemplo «Almanaques») y pulsa **«＋ Añadir producto aquí»**.
2. **1. Foto de portada**: pulsa **«📷 Elegir foto de portada»** y elige el archivo
   (el campo de archivo se llama «Archivo de la foto de portada»),
   **o** pega el enlace de la foto en la casilla **«Enlace de la foto de portada»**.
3. **2. Foto del interior** (opcional): igual, con «Elegir foto del interior» o su casilla de enlace.
   En la ficha del producto, la portada y el interior se van alternando solos.
4. **3. Título**: por ejemplo «Almanaque El Pequeño Luchador 1953».
5. **Sección**, **Colección o serie** (opcional), **Precio en euros** (por ejemplo `8`),
   **Unidades** (cuántas hay para vender) y **Año** (opcional).
6. **Medidas** (por ejemplo `16 × 22 cm`) y **Vertical u horizontal**. En la ficha sale «Formato: 16 × 22 cm, vertical».
7. **Frase corta** (sale en la tarjeta) y **Descripción completa** (sale en la ficha).
8. Pulsa **«💾 Guardar producto»** y espera el aviso **«✓ Producto añadido»**.

Consejos: una foto por producto como mínimo (la portada). Fotos JPG, PNG o WEBP; se reducen solas.
Un vídeo es opcional (máximo 24 MB).

## 3. Cambiar, mover o borrar un producto
Encima de cada producto hay:
- **«✏️ Editar»**: cambiar fotos, título, precio, unidades, textos.
- **«🗑 Borrar»**: lo quita de la tienda (pide confirmación).
- **◀ / ▶**: lo mueve un puesto antes o después dentro de su sección.

## 4. Secciones
- **«＋ Nueva sección»** (barra negra): crea una sección, por ejemplo «Láminas».
  Se elige en qué bloque aparece (Reediciones, Cómics infantiles o Láminas y más)
  y si las fotos son verticales o apaisadas.
- En cada sección: **«✏️ Editar sección»**, **«▲ Subir»**, **«▼ Bajar»**.
- **«🗑 Borrar sección»** solo aparece cuando la sección está vacía.

## 5. Textos de la página
- Portada: **«✏️ Editar textos de la portada»** (titular grande, frase de debajo, aviso de la tira de portadas).
- Cada bloque (Reediciones, Cómics infantiles…): **«✏️ Editar este título»**.
- Pie de página: **«✏️ Editar contacto y textos del pie»** (correo, teléfono, horario).

## 6. Terminar
Pulsa **«Salir»** en la barra negra.

## Dónde se guarda
- Al momento, en Cloudflare (la web publicada). Cada guardado deja además una copia de seguridad de 90 días.
- Si está activada la copia en GitHub, cada cambio se copia también en el repositorio
  `laminasdedibujo/reediciones`, rama **`copia-web`**: `datos/catalogo.json` y las fotos en `datos/fotos/`.

## Código de cada tebeo (referencia)

Cada tebeo tiene un código de dos letras y tres números. Se pone solo al guardar un tebeo nuevo; no hay que escribirlo.

- **AL** = Almanaques (AL001, AL002…)
- **CO** = Colecciones
- **AV** = Aventuras completas
- **IN** = Cómics infantiles

El código no cambia nunca, aunque se cambie el precio o el título. Si se borra un tebeo, su número no se vuelve a usar. Sale en la ficha del tebeo («Referencia») y en cada pedido del panel de ventas.
