import PaginaEnlaces from '../components/PaginaEnlaces';
import { PAGINAS } from '../meta';

const DOCS = 'https://www.malvinasargentinas.gob.ar/docs/biblioteca/';
const LEGIS = 'https://www2.malvinasargentinas.gob.ar/apps/legislacion/';

// Documentos del Municipio. Los servicios online están en la página Servicios
const SECCIONES = [
  {
    titulo: 'Legislación municipal',
    items: [
      { titulo: 'Ordenanzas', descripcion: 'Normas sancionadas por el Honorable Concejo Deliberante.', to: '/normas?tipo=ordenanza' },
      { titulo: 'Todas las normas', descripcion: 'Buscador de normas por palabra clave, tipo, tema, año y estado.', to: '/normas' },
      { titulo: 'Digesto Municipal y Boletines Oficiales', descripcion: 'Volúmenes del Digesto y Boletines Oficiales completos.', to: '/boletines' },
      { titulo: 'Fiscal y Tarifarias (históricas)', descripcion: 'Historial de las Ordenanzas Fiscales y Tarifarias.', href: 'https://www.malvinasargentinas.gob.ar/fiscal-y-tarifaria' },
      { titulo: 'Adhesiones', descripcion: 'Adhesiones del Municipio a leyes nacionales y provinciales.', href: `${LEGIS}adhesiones.php` },
      { titulo: 'Protocolo por violencia o acoso laboral', descripcion: 'Protocolo de prevención y abordaje en el ámbito municipal.', href: `${LEGIS}protocolo_acoso_laboral.php` },
      { titulo: 'Ordenanzas de General Sarmiento', descripcion: 'Normas del ex Partido de General Sarmiento.', href: `${DOCS}gobierno/GOB_ord_gral_sarmiento.pdf`, pdf: true },
    ],
  },
  {
    titulo: 'Planeamiento urbano y edificación',
    items: [
      { titulo: 'Nuevo Código de Edificación - Malvinas Argentinas', descripcion: 'Texto ordenado. Resolución IMDUVI 55/06.', href: `${DOCS}gobierno/codigo_edificacion_cema.pdf`, pdf: true },
      { titulo: 'Código de Edificación - Gral. Sarmiento', descripcion: 'Código de edificación del ex Partido de General Sarmiento.', href: `${DOCS}gobierno/codigo_edificacion.pdf`, pdf: true },
      { titulo: 'Código Urbano de Malvinas Argentinas', descripcion: 'Normas de uso y ocupación del suelo del distrito.', href: `${DOCS}planeamiento/CUMA.pdf`, pdf: true },
      { titulo: 'Documento Preliminar Diagnóstico Urbano', descripcion: 'Diagnóstico urbano preliminar del Partido.', href: `${DOCS}gobierno/diagnostico_preliminar.pdf`, pdf: true },
      { titulo: 'Nueva Ciudad Malvinas Argentinas', descripcion: 'Decreto Municipal 576/08, convalidado por el Decreto Provincial 2455/09.', href: `${DOCS}gobierno/nuevaciudad.pdf`, pdf: true },
      { titulo: 'Mapa de estado', descripcion: 'Organigrama municipal: secretarías, áreas y autoridades.', href: 'https://www2.malvinasargentinas.gob.ar/apps/mapaestado/' },
    ],
  },
];

export default function Municipal() {
  return (
    <PaginaEnlaces
      titulo={PAGINAS['/municipal'].titulo}
      descripcion={PAGINAS['/municipal'].descripcion}
      secciones={SECCIONES}
    />
  );
}
