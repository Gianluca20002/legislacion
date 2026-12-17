import process from 'node:process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { NORMAS } from './src/data/normas.js'
import { BOLETINES } from './src/data/boletines.js'
import { IMAGEN_COMPARTIR, PAGINAS, SITIO, metaNorma, recortar, tituloCompleto } from './src/meta.js'

const escaparXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escaparHtml = (s) => escaparXml(s).replace(/"/g, '&quot;')

/* Vista previa al compartir (WhatsApp, Facebook, X): esas apps leen el HTML sin ejecutar JavaScript, así que el
   título, la descripción y la imagen de cada página tienen que estar escritos en su HTML. Después del build se
   genera uno por página a partir de dist/index.html: /normas -> normas.html, /norma/<id> -> norma/<id>.html
   (el .htaccess los sirve sin la extensión). El resto del HTML es el mismo: la página funciona igual. */
function vistaPrevia(sitioUrl) {
  const base = sitioUrl?.replace(/\/+$/, '')
  let dir = 'dist'

  function conMeta(html, { titulo, descripcion, ruta, noindex = false }) {
    const t = escaparHtml(tituloCompleto(titulo))
    const d = escaparHtml(recortar(descripcion))
    const etiquetas = [
      `<meta property="og:title" content="${t}" />`,
      `<meta property="og:description" content="${d}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    ]
    if (noindex) etiquetas.push('<meta name="robots" content="noindex" />')
    // La URL y la imagen tienen que ser direcciones completas: sin SITIO_URL no se pueden armar
    if (base) {
      const url = escaparHtml(base + ruta)
      etiquetas.push(
        `<link rel="canonical" href="${url}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:image" content="${escaparHtml(base + IMAGEN_COMPARTIR.ruta)}" />`,
        `<meta property="og:image:width" content="${IMAGEN_COMPARTIR.ancho}" />`,
        `<meta property="og:image:height" content="${IMAGEN_COMPARTIR.alto}" />`,
        `<meta property="og:image:alt" content="${escaparHtml(IMAGEN_COMPARTIR.alt)}" />`
      )
    }
    return html
      .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`)
      .replace(/\s*<\/head>/, `\n${etiquetas.map((e) => `    ${e}\n`).join('')}  </head>`)
  }

  return {
    name: 'vista-previa',
    apply: 'build',
    configResolved(config) {
      dir = path.resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      if (!base) this.warn('Falta SITIO_URL en frontend/.env: la vista previa al compartir va sin imagen ni URL (ver README)')
      const original = await readFile(path.join(dir, 'index.html'), 'utf8')
      const descripcionGeneral = original.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? SITIO
      const paginas = [
        { archivo: 'index.html', ruta: '/', titulo: '', descripcion: descripcionGeneral },
        ...Object.entries(PAGINAS).map(([ruta, p]) => ({ archivo: `${ruta.slice(1)}.html`, ruta, ...p })),
        ...NORMAS.map((n) => ({ archivo: `norma/${n.id}.html`, ruta: `/norma/${n.id}`, ...metaNorma(n) })),
      ]
      await mkdir(path.join(dir, 'norma'), { recursive: true })
      for (const p of paginas) await writeFile(path.join(dir, p.archivo), conMeta(original, p))
      console.log(`vista previa: ${paginas.length} páginas con su título y descripción${base ? ', URL e imagen' : ''}`)
    },
  }
}

/* Genera sitemap.xml (todas las páginas y normas, para que Google las encuentre) y robots.txt en cada build.
   Necesita la dirección pública del sitio en SITIO_URL (archivo .env), porque el sitemap lleva URLs completas. */
function sitemap(sitioUrl) {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      // El panel de administración (/admin) no debe aparecer en Google
      const carpetaAdmin = (sitioUrl ? new URL(sitioUrl).pathname.replace(/\/*$/, '') : '') + '/admin'
      const robots = ['User-agent: *', 'Allow: /', `Disallow: ${carpetaAdmin}`]
      if (!sitioUrl) {
        this.warn('Falta SITIO_URL en frontend/.env: no se genera sitemap.xml (ver README)')
      } else {
        const base = sitioUrl.replace(/\/+$/, '')
        // Fecha de la última actualización de cada volumen del Digesto
        const ultima = BOLETINES.map((b) => b.actualizado).sort().at(-1)
        const urls = [
          { ruta: '/', fecha: ultima, prioridad: '1.0' },
          { ruta: '/normas', fecha: ultima, prioridad: '0.9' },
          { ruta: '/boletines', fecha: ultima, prioridad: '0.8' },
          // El resto de las páginas fijas (ayuda, municipal, servicios, documentos de las tarjetas del inicio)
          ...Object.keys(PAGINAS)
            .filter((ruta) => !['/normas', '/boletines'].includes(ruta))
            .map((ruta) => ({ ruta, prioridad: '0.5' })),
          ...NORMAS.map((n) => ({
            ruta: `/norma/${n.id}`,
            fecha: n.volumenes.map((v) => v.actualizado).sort().at(-1),
            prioridad: '0.7',
          })),
        ]
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls.map(
            (u) =>
              `  <url><loc>${escaparXml(base + u.ruta)}</loc>${u.fecha ? `<lastmod>${u.fecha}</lastmod>` : ''}<priority>${u.prioridad}</priority></url>`
          ),
          '</urlset>',
          '',
        ].join('\n')
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
        robots.push('', `Sitemap: ${base}/sitemap.xml`)
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const sitioUrl = loadEnv(mode, process.cwd(), '').SITIO_URL
  // Carpeta donde se publica, sacada de SITIO_URL: "https://www2.../apps/legislacion" -> "/apps/legislacion/".
  // Sólo para el build: en `npm run dev` el sitio sigue en http://localhost:5173/
  const carpeta = mode === 'production' && sitioUrl ? new URL(sitioUrl).pathname.replace(/\/*$/, '/') : '/'

  return {
    base: carpeta,
    plugins: [react(), sitemap(sitioUrl), vistaPrevia(sitioUrl)],
    server: {
      open: true,
    },
    build: {
      rollupOptions: {
        output: {
          // React y React Router en un archivo aparte: casi nunca cambian, así el navegador los conserva en caché
          // aunque se publique una versión nueva del sitio
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
          },
        },
      },
    },
  }
})
