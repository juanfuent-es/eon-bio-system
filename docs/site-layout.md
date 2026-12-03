# Layout compartido

`src/app/layout.tsx` envuelve todas las rutas con `SiteHeader`, `Main` y el footer. Las páginas no agregan headers propios ni botones flotantes sobre el hero.

`SiteHeader` muestra enlaces a `/muscle-assessment`, `/sistema`, `/publicaciones` y `/aplica`, en ese orden. El logo circular lleva a `/`; no hay un botón Home y `/home` permanece accesible por URL sin aparecer en el menú. Las rutas hijas mantienen activo su enlace de sección.

En móvil la hamburguesa se convierte en botón de cerrar y abre un menú fijo a pantalla completa en fondo blanco que entra y sale deslizándose desde la izquierda (`translate-x`, sin fade), con todo el texto alineado a la izquierda. Al fondo asoma el símbolo de la serpiente (`/logos/symbol.svg`) en vertical, relleno con el degradado `orange-green` (el símbolo se usa como máscara), al 30% de opacidad y a unos 150% del alto de la pantalla, colocado para que asome la cabeza de la serpiente del lado derecho; un contenedor con `overflow-hidden` lo recorta para que no alargue el scroll. Arriba va el logotipo completo con eslogan: `/logos/eon-logotype-slogan.svg` es blanco y se pinta en `green-950` usándolo como máscara CSS (utilidades mask de Tailwind). Al centro van las secciones en serif `text-3xl`, en el mismo orden y con la activa en naranja. Abajo van tres niveles tipográficos (sección en eyebrow naranja → dato `text-sm` → detalle `text-xs` atenuado): Contacto (Mail y WhatsApp, cada uno con su enlace) y Horario (días y horas) en pares compactos de dato y valor sin interlineado extra y Visítanos (la dirección enlaza a Google Maps, sin mapa embebido). Cierra con una sola fila, centrada en vertical: redes a la izquierda seguidas de los legales; el fineprint sólo aparece en el footer. Debe caber sin scroll en un móvil de 390×844. Mientras está abierto bloquea el scroll de la página. Se cierra al elegir destino, con Escape (el foco regresa al botón) o al pasar a escritorio.

Navegación, contacto, ubicación, redes y legales viven en `src/lib/site.ts`, que comparten el header y el footer; cualquier cambio de esos datos se hace ahí.

`Hero` conserva el diseño original: fotografía, degradados, bordes redondeados, contenido inferior y la textura de ruido de `Wallpaper` superpuesta sobre la imagen. Cada página aporta imagen, título, texto y acciones.

Todos los testimonios usan `TestimonialLargeQuote`, que incluye el fondo `Wallpaper` de tono `colors`, la cita centrada, el avatar circular y los datos del autor. La cita tiene una escala propia ligeramente mayor que el texto de lectura y admite `<strong>` y `<em>` para enfatizar sin alterar el contenido. El perfil usa una separación fija y compacta; nombre y byline no agregan márgenes ni padding. Las páginas aportan contenido y enlaces sin reemplazar el fondo ni envolverlo en otro `Wallpaper`. La textura de ruido de `Wallpaper` es decorativa (`aria-hidden`) y usa `pointer-events-none` para permitir clics en el contenido.

La navegación usa `NavButtonLink` y `navButtonStyles`, independientes de los botones de acción. Conserva las pills originales con tipografía serif, fondo blanco y hover/activo naranja con texto blanco. Los controles de acción usan `Button` o `ButtonLink`, con variantes `primary`, `secondary` y `soft`. Sus tamaños y estilos se mantienen separados de la navegación. Los controles de reproducción y acordeón conservan su forma según su función.

Las páginas de documentos que no tienen hero reservan espacio para el header mediante `main:not(:has(> .hero))` en `globals.css`.

## Tipografía y controles globales

`globals.css` es la fuente de tamaños e interlineados. `html` conserva una base fija de 16px para que los breakpoints tipográficos no escalen también todos los espacios expresados en rem. El texto de lectura crece mediante `--type-body`; los títulos usan `--type-h1`, `--type-h2` y `--type-h3`. Los testimonios usan `--type-subtitle` y su interlineado se define en `.testimonial blockquote`, incluyendo cualquier párrafo dentro de la cita.

`Heading`, `Subheading` y `Text` aportan estructura, sin escalas de tamaño propias. No agregar utilidades `text-lg`, `text-2xl` o `leading-*` a párrafos o títulos en páginas. Los roles especiales se definen una sola vez en el CSS global: subtítulo del hero, título de tarjeta, precio, autor y enlace del testimonio, footer y contenido editorial.

Los botones de acción usan `.action-button`, con fuente de 16px, altura mínima de 40px y ancho mínimo de 160px limitado por el contenedor. Los tamaños md/lg cambian sólo el padding: 6px/24px y 8px/28px en Y/X. Las pestañas comparten aspecto, con ancho flexible para pantallas estrechas. No agregar padding ni tamaño tipográfico a los botones desde las páginas. La navegación conserva su componente y su tipografía serif independientes.

La galería de indicadores de Muscle Assessment usa `.assessment-gallery` para ocupar todo el ancho sin padding exterior ni `Container`. En móvil muestra una tarjeta por fila, desde 768px dos columnas con la quinta tarjeta extendida a ambas, y desde 1024px tres tarjetas arriba y dos abajo.
