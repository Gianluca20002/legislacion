import PaginaEnlaces from '../components/PaginaEnlaces';
import { PAGINAS } from '../meta';

const WWW = 'https://www.malvinasargentinas.gob.ar/';
const WWW2 = 'https://www2.malvinasargentinas.gob.ar/';

// Servicios online del Municipio, tomados del portal oficial (malvinasargentinas.gob.ar)
const SECCIONES = [
  {
    titulo: 'Trámites y pagos',
    items: [
      { titulo: 'Pagos online', descripcion: 'Pagá tasas y tributos municipales desde tu celular o computadora.', href: 'https://pagosonline.malvinasargentinas.gob.ar/home' },
      { titulo: 'Habilitá tu comercio', descripcion: 'Iniciá y seguí el trámite de habilitación de comercios en línea.', href: 'https://habilitaciones-vecino.malvinasargentinas.gob.ar/' },
      { titulo: 'Malvinas Habilita', descripcion: 'Sistema de habilitaciones municipales.', href: `${WWW}app-habilita/` },
      { titulo: 'Reclamo de Defensa del Consumidor', descripcion: 'Presentá un reclamo ante la Oficina Municipal de Defensa del Consumidor.', href: `${WWW2}apps/consumidor/reclamo-consumidor.php` },
      { titulo: 'Poda y extracción de árboles', descripcion: 'Requisitos y pasos para solicitar la poda o extracción de árboles.', href: `${WWW}pages/poda-y-extraccion-de-arboles/` },
    ],
  },
  {
    titulo: 'Salud',
    items: [
      { titulo: 'Turnos de salud', descripcion: 'Pedí turnos en los centros de salud municipales.', href: 'https://malvinas-medicos.vercel.app/' },
      {
        titulo: 'App Malvinas',
        descripcion: 'Alertá sobre emergencias, accedé a telemedicina y gestioná turnos de pediatría e imágenes.',
        botones: [
          { texto: 'ANDROID', href: 'https://play.google.com/store/apps/details?id=com.softguard.android.Malvinas' },
          { texto: 'iOS', href: 'https://apps.apple.com/app/id6553946660' },
        ],
      },
    ],
  },
  {
    titulo: 'Empleo',
    items: [{ titulo: 'CV Online', descripcion: 'Cargá tu currículum en la bolsa de trabajo municipal.', href: `${WWW}app-laboral/index.php` }],
  },
  {
    titulo: 'Información y consultas',
    items: [
      { titulo: 'Guía de Servicios', descripcion: 'Todos los servicios y trámites del Municipio, con requisitos y lugares de atención.', href: `${WWW2}apps/servicios/` },
      { titulo: 'Mapa Interactivo', descripcion: 'Visor de mapas y catastro del Municipio.', href: 'http://mapas.malvinasargentinas.gov.ar/visor/map_default.phtml' },
      { titulo: 'Punto Digital', descripcion: 'Espacios con conectividad, capacitaciones y actividades gratuitas.', href: `${WWW}punto-digital` },
      { titulo: 'Portal Municipal', descripcion: 'Sitio oficial de la Municipalidad de Malvinas Argentinas.', href: WWW },
    ],
  },
];

export default function Servicios() {
  return (
    <PaginaEnlaces
      titulo={PAGINAS['/servicios'].titulo}
      descripcion={PAGINAS['/servicios'].descripcion}
      secciones={SECCIONES}
    />
  );
}
