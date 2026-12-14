/* Título y descripción de cada página, en un solo lugar. Los usan:
   - las páginas al abrirse en el navegador (usePagina.js), y
   - el build (vite.config.js), que los escribe en un HTML por página para que WhatsApp, Facebook y X muestren la
     vista previa del enlace (esas apps no ejecutan JavaScript, así que no ven lo que cambia usePagina). */
import { nombreNorma } from './api.js';
import { SECCIONES } from './data/secciones.js';

export const SITIO = 'Legislación Municipal — Malvinas Argentinas';

// Imagen de la vista previa (generada con scripts/imagen-compartir.mjs)
export const IMAGEN_COMPARTIR = { ruta: '/compartir.jpg', ancho: 1200, alto: 630, alt: 'Legislación Municipal de Malvinas Argentinas' };

// `titulo` vacío = el inicio
export const tituloCompleto = (titulo) => (titulo ? `${titulo} — Legislación Malvinas Argentinas` : SITIO);

// Las descripciones largas se cortan en una palabra, como las muestra Google (~160 caracteres)
export function recortar(txt, max = 160) {
  if (txt.length <= max) return txt;
  return `${txt.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

// Páginas fijas. La descripción del inicio es la de index.html
export const PAGINAS = {
  '/normas': {
    titulo: 'Buscador de normas',
    descripcion:
      'Buscador de normas del Digesto Municipal de Malvinas Argentinas: ordenanzas, decretos, resoluciones y leyes por palabra clave, número, tema, tipo y año.',
  },
  '/boletines': {
    titulo: 'Boletines Oficiales y Digesto Municipal',
    descripcion:
      'Boletines Oficiales del Municipio de Malvinas Argentinas y volúmenes del Digesto Municipal, con sus PDF completos para consultar y descargar.',
  },
  '/ayuda': {
    titulo: 'Cómo leer una norma',
    descripcion:
      'Guía para leer una norma municipal de Malvinas Argentinas: tipos de norma, sus partes (visto, considerando, articulado y anexos) y estados de vigencia.',
  },
  '/municipal': {
    titulo: 'Municipal',
    descripcion:
      'Documentos del Municipio de Malvinas Argentinas: legislación, ordenanzas fiscales y tarifarias, adhesiones, códigos de edificación y urbano, y planeamiento.',
  },
  '/servicios': {
    titulo: 'Servicios online',
    descripcion:
      'Servicios online del Municipio de Malvinas Argentinas: pagos, habilitaciones, reclamos, turnos de salud, empleo, mapas y guía de trámites.',
  },
  // Páginas de documentos de las tarjetas del inicio (src/data/secciones.js)
  ...Object.fromEntries(Object.entries(SECCIONES).map(([ruta, { titulo, descripcion }]) => [ruta, { titulo, descripcion }])),
};

export function metaNorma(norma) {
  return {
    titulo: `${nombreNorma(norma)}: ${norma.titulo}`,
    descripcion: `${nombreNorma(norma)} de Malvinas Argentinas: ${norma.titulo}. ${norma.resumen}`,
  };
}
