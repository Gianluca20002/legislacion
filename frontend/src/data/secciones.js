/* Páginas de documentos a las que llevan las tarjetas del inicio (Normas de otras jurisdicciones, Fiscal y tarifaria,
   Presupuestos, General Sarmiento, Obras públicas). Cada una se muestra con PaginaEnlaces: una tarjeta por documento.
   meta.js toma de acá el título y la descripción de cada página (vista previa al compartir y sitemap). */
import { BOLETINES } from './boletines.js';

const DOCS = 'https://www.malvinasargentinas.gob.ar/docs/biblioteca/';

// Tarjeta de un volumen del Digesto, con su PDF
function volumen(vol) {
  const b = BOLETINES.find((x) => x.vol === vol);
  return { titulo: `Digesto Vol. ${b.vol}: ${b.nombre}`, descripcion: b.descripcion, href: b.pdf, pdf: true };
}

export const SECCIONES = {
  '/otras-jurisdicciones': {
    titulo: 'Normas de otras jurisdicciones',
    descripcion:
      'Legislación provincial y nacional, jurisprudencia y doctrina: enlaces a los buscadores oficiales de la Provincia de Buenos Aires y de la Nación.',
    secciones: [
      {
        titulo: 'Legislación y jurisprudencia',
        items: [
          { titulo: 'Legislación provincial', descripcion: 'Normas de la Provincia de Buenos Aires (Dirección de Información Jurídica y Legislativa).', href: 'https://normas.gba.gob.ar/' },
          { titulo: 'Legislación nacional', descripcion: 'Buscador de leyes, decretos y resoluciones nacionales en Argentina.gob.ar.', href: 'https://www.argentina.gob.ar/normativa/buscar' },
          { titulo: 'Jurisprudencia, doctrina y legislación', descripcion: 'Sistema Argentino de Información Jurídica (SAIJ).', href: 'https://www.saij.gob.ar/' },
        ],
      },
    ],
  },
  '/fiscal-y-tarifaria': {
    titulo: 'Fiscal y tarifaria',
    descripcion:
      'Ordenanza Fiscal y Ordenanza Tarifaria vigentes del Municipio de Malvinas Argentinas, y el historial de años anteriores.',
    secciones: [
      {
        titulo: 'Ordenanzas Fiscal y Tarifaria',
        items: [
          volumen('9 A'),
          volumen('9 B'),
          { titulo: 'Fiscal y Tarifarias (históricas)', descripcion: 'Ordenanzas Fiscales y Tarifarias de cada año.', href: 'https://www.malvinasargentinas.gob.ar/fiscal-y-tarifaria' },
        ],
      },
    ],
  },
  '/presupuestos': {
    titulo: 'Presupuestos',
    descripcion:
      'Presupuesto del Municipio de Malvinas Argentinas: el volumen vigente del Digesto y el historial de presupuestos desde 1996.',
    secciones: [
      {
        titulo: 'Presupuesto municipal',
        items: [
          volumen('21'),
          { titulo: 'Presupuestos (históricos)', descripcion: 'Presupuestos del Municipio desde 1996.', href: `${DOCS}digesto/presupuestos-historicos-96-2026.pdf`, pdf: true },
        ],
      },
    ],
  },
  '/general-sarmiento': {
    titulo: 'Legislación de General Sarmiento',
    descripcion: 'Ordenanzas y Código de Edificación del ex Partido de General Sarmiento, del que se formó Malvinas Argentinas.',
    secciones: [
      {
        titulo: 'Ex Partido de General Sarmiento',
        items: [
          { titulo: 'Ordenanzas de General Sarmiento', descripcion: 'Normas del ex Partido de General Sarmiento.', href: `${DOCS}gobierno/GOB_ord_gral_sarmiento.pdf`, pdf: true },
          { titulo: 'Código de Edificación - Gral. Sarmiento', descripcion: 'Código de edificación del ex Partido de General Sarmiento.', href: `${DOCS}gobierno/codigo_edificacion.pdf`, pdf: true },
        ],
      },
    ],
  },
  '/obras-y-planeamiento': {
    titulo: 'Obras públicas, edificación y planeamiento urbano',
    descripcion:
      'Códigos de edificación y urbano, plan de ordenamiento, y los volúmenes del Digesto de obras públicas y ordenamiento del suelo de Malvinas Argentinas.',
    secciones: [
      {
        titulo: 'Obras públicas y ordenamiento del suelo',
        items: [volumen('6'), volumen('2')],
      },
      {
        titulo: 'Edificación y planeamiento urbano',
        items: [
          { titulo: 'Nuevo Código de Edificación - Malvinas Argentinas', descripcion: 'Texto ordenado. Resolución IMDUVI 55/06.', href: `${DOCS}gobierno/codigo_edificacion_cema.pdf`, pdf: true },
          { titulo: 'Código Urbano de Malvinas Argentinas', descripcion: 'Normas de uso y ocupación del suelo del distrito.', href: `${DOCS}planeamiento/CUMA.pdf`, pdf: true },
          { titulo: 'Plan de Ordenamiento y Desarrollo Urbano 2005-2015', descripcion: 'Plan de ordenamiento y desarrollo urbano de Malvinas Argentinas.', href: `${DOCS}planeamiento/PODUMA.pdf`, pdf: true },
          { titulo: 'Documento Preliminar Diagnóstico Urbano', descripcion: 'Diagnóstico urbano preliminar del Partido.', href: `${DOCS}gobierno/diagnostico_preliminar.pdf`, pdf: true },
          { titulo: 'Nueva Ciudad Malvinas Argentinas', descripcion: 'Decreto Municipal 576/08, convalidado por el Decreto Provincial 2455/09.', href: `${DOCS}gobierno/nuevaciudad.pdf`, pdf: true },
        ],
      },
    ],
  },
};
