# Publicación de imágenes del blog

Este documento define el contrato entre el frontend de EON BioSystem y el servidor que guarda/publica las imágenes del blog. El proyecto que recibe las cargas puede estar hecho en React u otra tecnología; React por sí solo no guarda ni sirve archivos. El servidor HTTP o servicio de almacenamiento debe hacer que cada URL pública responda con la imagen.

## Contrato de URL

Usar rutas públicas en el mismo dominio, con este formato:

```text
/media/publicaciones/<slug>/<variant>.<extension>
```

Ejemplo para una portada:

```text
/media/publicaciones/beneficios-del-entrenamiento/desktop.webp
/media/publicaciones/beneficios-del-entrenamiento/tablet.webp
/media/publicaciones/beneficios-del-entrenamiento/mobile.webp
/media/publicaciones/beneficios-del-entrenamiento/og.jpg
```

El prefijo `/media/` separa los archivos de las páginas `/publicaciones/...` que sirve Next.js. Para no romper los enlaces cuando cambie el slug de un artículo, mantener la carpeta original o usar un identificador estable en vez del slug.

La API debe devolver estas rutas con `/` inicial en `cover_image.variants.desktop.url`, `tablet.url`, `mobile.url` y `cover_image.og.url`. Por ejemplo:

```json
{
  "cover_image": {
    "url": "/media/publicaciones/beneficios-del-entrenamiento/desktop.webp",
    "variants": {
      "desktop": { "url": "/media/publicaciones/beneficios-del-entrenamiento/desktop.webp", "width": 1920, "height": 1080, "type": "image/webp" },
      "tablet": { "url": "/media/publicaciones/beneficios-del-entrenamiento/tablet.webp", "width": 1280, "height": 720, "type": "image/webp" },
      "mobile": { "url": "/media/publicaciones/beneficios-del-entrenamiento/mobile.webp", "width": 768, "height": 432, "type": "image/webp" }
    },
    "og": { "url": "/media/publicaciones/beneficios-del-entrenamiento/og.jpg", "width": 1200, "height": 630, "type": "image/jpeg" }
  }
}
```

Con una ruta relativa al origen, el navegador usa `https://eonbiosystem.com` como origen. También se aceptan URLs absolutas HTTPS si el servidor de medios usa otro dominio. No devolver rutas del disco como `/srv/blog/...` ni rutas relativas sin `/` inicial.

## Dónde guardar los archivos

Mantener las cargas fuera del bundle y del directorio de build de Next.js. Una distribución simple en el servidor que aloja los medios es:

```text
/srv/eon-blog-media/publicaciones/<slug>/desktop.webp
/srv/eon-blog-media/publicaciones/<slug>/tablet.webp
/srv/eon-blog-media/publicaciones/<slug>/mobile.webp
/srv/eon-blog-media/publicaciones/<slug>/og.jpg
```

El servidor web debe mapear `/media/publicaciones/` a `/srv/eon-blog-media/publicaciones/`. El proceso web necesita permiso de lectura y recorrido de directorios. Las cargas deben conservar extensiones y tipos MIME correctos; WebP debe responder como `image/webp` y JPEG como `image/jpeg`.

## Configurar el servidor que recibe el dominio público

El servidor frontal de `eonbiosystem.com` actualmente envía las rutas al frontend Next.js. Debe interceptar `/media/publicaciones/` antes de la regla general `/` y servir la carpeta o enviarla al servidor de medios. Elegir una sola de estas opciones.

### Opción A: carpeta compartida o montada en el servidor frontal

Para Nginx:

```nginx
location ^~ /media/publicaciones/ {
    alias /srv/eon-blog-media/publicaciones/;
    autoindex off;
    add_header Cache-Control "public, max-age=3600";
}

location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

Para Apache, colocar la exclusión y el `Alias` antes del proxy general a Next.js:

```apache
ProxyPass /media/publicaciones/ !
Alias /media/publicaciones/ /srv/eon-blog-media/publicaciones/

<Directory /srv/eon-blog-media/publicaciones/>
    Require all granted
    Options -Indexes
</Directory>

ProxyPass / http://127.0.0.1:3000/
ProxyPassReverse / http://127.0.0.1:3000/
```

### Opción B: servidor de medios separado

Si los archivos están en otro servidor, el frontal debe hacer proxy de ese prefijo al servidor de medios antes del proxy general a Next.js. Para Nginx:

```nginx
location ^~ /media/publicaciones/ {
    proxy_pass http://MEDIA_SERVER;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

`MEDIA_SERVER` debe reemplazarse por la dirección interna del servidor que publica los archivos. Debe exponer el mismo prefijo `/media/publicaciones/`; sin una URI adicional al final de `proxy_pass`, Nginx conserva la ruta completa.

Para Apache:

```apache
ProxyPass        /media/publicaciones/ http://MEDIA_SERVER/media/publicaciones/
ProxyPassReverse /media/publicaciones/ http://MEDIA_SERVER/media/publicaciones/

ProxyPass        / http://127.0.0.1:3000/
ProxyPassReverse / http://127.0.0.1:3000/
```

No se debe exponer el endpoint de carga por esta ruta pública. Esta configuración sirve archivos existentes; la carga y autorización deben seguir controladas por el proyecto que administra las imágenes.

## Caché y reemplazo de imágenes

La configuración de ejemplo cachea por una hora para que una portada reemplazada no permanezca obsoleta demasiado tiempo. Si los nombres de archivo incluyen una versión inmutable o hash de contenido, se puede extender la caché. Evitar `immutable` si se reemplazará una imagen conservando exactamente la misma URL.

## Verificación de despliegue

Después de configurar el servidor, probar una imagen real desde fuera de la red del servidor:

```bash
curl -I https://eonbiosystem.com/media/publicaciones/beneficios-del-entrenamiento/desktop.webp
```

La respuesta esperada es `200`, con `Content-Type: image/webp` y acceso por HTTPS. Verificar también una URL `og.jpg` y que los archivos se sigan sirviendo después de reiniciar o desplegar el frontend. Un `404` suele indicar un mapeo de ruta o nombre de archivo incorrecto; un `403`, permisos de lectura; y un `502`, una dirección/puerto incorrecto del servidor de medios.

## Cambios requeridos en este frontend

No requiere configuración adicional de Next.js: las portadas del listado y del artículo usan `<img>` sin pasar por el optimizador de imágenes, y Open Graph utiliza `metadataBase` para resolver URLs que empiezan con `/`. La API debe devolver las rutas públicas establecidas arriba y el servidor frontal debe servirlas antes de enviar las demás rutas a Next.js.
