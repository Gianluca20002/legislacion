# Legislación Municipal — Malvinas Argentinas

Digesto web de ordenanzas, decretos, resoluciones, disposiciones y leyes del Municipio, con los volúmenes del
Digesto Municipal y los Boletines Oficiales.
Usa el mismo diseño que la **Guía de trámites** (React + Vite + Tailwind, paleta navy/verde, fuente Baloo 2 —servida desde el propio sitio con el paquete `@fontsource/baloo-2`—,
mismos logos, header y footer con emergencias).

## Cómo levantarla

```
cd frontend
npm install   # sólo la primera vez
npm run dev   # http://localhost:5173
```

Otros comandos: `npm run lint` (revisa el código), `npm run build` (genera `frontend/dist/`) y
`npm run preview` (sirve el build para probarlo).

## Publicarla

La primera vez, copiar `frontend/.env.example` como `frontend/.env` y poner en `SITIO_URL` la dirección
pública real del sitio: con eso cada build genera `sitemap.xml` (todas las páginas y normas, para Google),
`robots.txt` y la vista previa completa al compartir. Sin `SITIO_URL` el build avisa, no genera el sitemap y la
vista previa sale sin imagen.

Si `SITIO_URL` incluye una carpeta (hoy: `https://www2.malvinasargentinas.gob.ar/apps/legislacion`), el build
arma el sitio para esa carpeta. `npm run dev` sigue funcionando en `http://localhost:5173/`.

`npm run build` y subir el contenido de `frontend/dist/` a esa carpeta del servidor. El servidor tiene que servir
`/normas` desde `normas.html` y `/norma/<id>` desde `norma/<id>.html`, mandar cualquier otra ruta a
`index.html` y agregar las cabeceras de seguridad:

- **nginx** (el servidor actual de www2): agregar `frontend/nginx-legislacion.conf` a su configuración. Ahí
  también está explicado qué hacer con el `index.php` del sitio anterior.
- **Apache**: ya lo hace el `.htaccess` (en `frontend/public/`, Vite lo copia a `dist/`), que además fuerza HTTPS.

### Vista previa al compartir (WhatsApp, Facebook, X)

Esas apps leen el HTML sin ejecutar JavaScript. Por eso el build escribe un HTML por página (inicio, secciones y
cada norma) con su título, descripción, URL e imagen; los textos salen de `frontend/src/meta.js`. La imagen es
`frontend/public/compartir.jpg` y se rehace con `node scripts/imagen-compartir.mjs` (dentro de `frontend/`).
WhatsApp y Facebook guardan la vista previa un tiempo: para ver un cambio enseguida, usar el
[depurador de Facebook](https://developers.facebook.com/tools/debug/) ("Volver a extraer").

## Páginas

- `/` — Buscador con resultados en vivo, accesos por tipo de norma, "Por Boletín" y "Por nro. de Norma",
  volúmenes del Digesto y normas más recientes.
- `/normas` — Listado con filtros (texto, tipo, tema, año, estado), agrupado por tema. Los filtros quedan en
  la URL (ej. `/normas?tema=comercio&tipo=ordenanza`) para poder compartirlos. También acepta `?numero=1005/08`.
  La búsqueda entiende cómo se citan las normas: "Ord. N° 1.005/08" encuentra la Ordenanza 1005/2008.
- `/norma/:id` — Detalle: estado de vigencia, texto (si está cargado) o enlace al volumen del Digesto,
  circuitos administrativos, ficha, tema, normas relacionadas, copiar enlace e imprimir/PDF.
- `/boletines` — Volúmenes del Digesto Municipal y buscador de Boletines Oficiales, suplementos y digestos.
- `/ayuda` — Cómo leer una norma (tipos, partes y estados de vigencia).
- `/municipal` y `/servicios` — Enlaces a documentos y servicios online del portal municipal.
- `/admin` — Panel de administración (con login) para cargar, editar y borrar normas. Ver `backend/`.

Cualquier otra ruta redirige al inicio.

## Panel de administración (`/admin`)

Panel con usuario y contraseña para administrar las normas sin tocar código, respaldado por una API en
**PHP + MySQL** (carpeta `backend/`). El panel en React está en `frontend/src/admin/` y se descarga aparte,
solo al entrar a `/admin`, así que no afecta el peso del sitio público.

La instalación del backend (base de datos, configuración y primer usuario) la hace el área de sistemas en el
servidor: ver **`backend/README.md`**.

> **Nota:** hoy el panel guarda las normas en la base de datos, pero el **sitio público** sigue leyendo los
> datos de `frontend/src/data/`. Conectar las páginas públicas a la base (para que lo cargado en el panel se
> vea en el sitio) es el paso siguiente: implica cambiar `frontend/src/api.js` por llamadas a la API y ajustar
> cómo el build arma las vistas previas y el sitemap.

## Datos

Son datos **reales**, tomados de la página oficial de legislación del Municipio
(www2.malvinasargentinas.gob.ar/apps/legislacion). Todo está en `frontend/src/data/`, y las páginas lo leen
a través de `frontend/src/api.js` (normas y volúmenes) y `frontend/src/apiBoletines.js` (Boletines Oficiales,
aparte porque es una lista larga que sólo descargan las páginas que la usan). Para pasar a un backend
(PHP/MySQL como el de la Guía de trámites) sólo hay que cambiar esas funciones por llamadas a la API.

| Archivo | Qué tiene |
| --- | --- |
| `boletines.js` | Los volúmenes del Digesto: nombre, fecha de actualización, tapa, PDF y `contenido` (el índice). |
| `normas.js` | Arma las normas leyendo el `contenido` de cada volumen, más los temas, tipos y estados. |
| `boletinesOficiales.js` | Boletines Oficiales, suplementos y digestos, del más nuevo al más viejo. |

### Normas

Las normas **no se cargan una por una**: `normas.js` lee cada renglón del índice de los volúmenes
("Ord. 1.028/08 Programa ...") y saca el tipo, número, año y título. Para sumar o corregir una norma,
editá el `contenido` del volumen en `boletines.js`. El tema sale del volumen (`TEMA_POR_VOLUMEN`).

El id de cada norma es `tipo-número-año` (ej. `ordenanza-1005-2008`, `ley-24449` si no tiene año) y es el
que aparece en la URL: `/norma/ordenanza-1005-2008`.

Como el índice sólo trae tipo, número y título, el resto se completa a mano en dos tablas de `normas.js`:

- **`VIGENCIA`** — Estado confirmado de cada norma (`vigente`, `modificada` o `derogada`), con las normas que
  la modifican o derogan. **Las que no figuran se muestran como "Vigencia sin verificar"**: que una norma
  esté en el Digesto no garantiza que siga vigente. Las del Vol. 26 (COVID-19) se marcan como históricas.
- **`DETALLES`** — Fecha de sanción, Boletín de publicación, expediente, origen, resumen, visto,
  considerando y articulado. Todo es opcional; lo que se cargue aparece en la página de la norma.

Si alguna de las dos tablas nombra un id que no existe, se avisa en la consola del navegador.

### Sumar un Boletín Oficial nuevo

1. Agregarlo en `BOLETINES_OFICIALES` (`boletinesOficiales.js`) arriba del más reciente, con un `id` que no
   se repita. Dentro de cada año se muestran en el orden del archivo. El PDF se arma solo como
   `.../docs/biblioteca/boletines/<número>.pdf`; si no tiene PDF con ese nombre, marcarlo con `sinPdf: true`.
2. No hace falta tocar nada más: el banner de la página Boletines muestra solo el último Boletín Oficial
   (el primero de la lista que tiene PDF).

### Actualizar un volumen del Digesto

Cambiar su `actualizado` y su `contenido` en `boletines.js`. Los PDF se enlazan desde el sitio del Municipio.

### Imágenes (tapas y banners)

El sitio usa versiones WebP livianas, generadas desde las imágenes originales que se guardan en
`frontend/originales/` (esa carpeta no se publica):

- Tapas: original en `originales/tapas/vol12.jpg` → `public/digesto/tapas/vol12.webp` (300px de ancho).
- Banners: original en `originales/banners/banner.png` → `src/assets/banner.webp` (tamaño original).

Para sumar o cambiar una imagen, dejá el original en la carpeta que corresponde y corré `npm run imagenes`
(dentro de `frontend/`). En `boletines.js` la tapa se nombra sin extensión: `tapa('vol12')`.
