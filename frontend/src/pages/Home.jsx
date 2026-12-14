import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { filtrarNormas, nombreNorma } from '../api';
import { Resaltado, LupaIcon, PanelTitulo } from '../components/ui';
import IconSvg from '../components/IconSvg';
import { usePagina } from '../usePagina';

// Sólo hace falta si una búsqueda no encuentra nada: se descarga recién entonces (trae la lista de Boletines Oficiales)
const SugerenciasBusqueda = lazy(() => import('../components/SugerenciasBusqueda'));
// La lista de boletines es larga: se descarga recién al tocar "Por Boletín"
const ListaBoletines = lazy(() => import('../components/ListaBoletines'));

const LEGIS = 'https://www2.malvinasargentinas.gob.ar/apps/legislacion/';

// Íconos de las tarjetas (estilo lineal, 24×24)
const ICONOS = {
  balanza: '<path d="M12 3v18M7 21h10M5 7h14M12 4.5 5 7M12 4.5 19 7"/><path d="M5 7l-3 6a3 3 0 0 0 6 0z"/><path d="M19 7l-3 6a3 3 0 0 0 6 0z"/>',
  diario: '<rect x="7" y="3" width="14" height="16" rx="1.5"/><path d="M7 7H4v11.5A2.5 2.5 0 0 0 6.5 21H18"/><path d="M10 7h8M10 11h8M10 15h5"/>',
  lista: '<path d="M3 6h13M3 11h13M3 16h7"/><path d="M13 17l3 3 5-6"/>',
  libro: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M9 7v7M12 7v7"/>',
  tabla: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M3 14h18M8 9v11"/>',
  portapapeles: '<rect x="5" y="4" width="14" height="17" rx="1.5"/><path d="M9 4V3h6v1"/><circle cx="11.5" cy="12.5" r="2.5"/><path d="M13.3 14.3 16 17"/>',
  edificio: '<path d="M3 21V10l7-5 7 5v11"/><path d="M17 21V8h4v13"/><path d="M8 21v-5h4v5"/><path d="M8 11h.01M12 11h.01"/><path d="M2 21h20"/>',
};

// Tarjetas del inicio. `to`: página de este sitio; `href`: otra dirección (se abre en la misma pestaña)
const TARJETAS = [
  { titulo: 'Digesto municipal', icono: 'balanza', texto: 'Encontrá la compilación oficial de las ordenanzas, decretos, resoluciones y normas vigentes.', to: '/normas', ver: 'Ver todos' },
  { titulo: 'Boletín oficial', icono: 'diario', texto: 'Conocé los actos del gobierno municipal, normas, ordenanzas, decretos y resoluciones.', to: '/boletines', ver: 'Ver todos' },
  { titulo: 'Adhesiones', icono: 'lista', texto: 'Conocé las adhesiones de leyes y decretos que Malvinas decide aceptar, adoptar y aplicar.', href: `${LEGIS}adhesiones.php`, ver: 'Ver todos' },
  { titulo: 'Normas de otras jurisdicciones', icono: 'libro', texto: 'Encontrarás legislaciones provinciales, nacionales, jurisprudencia y doctrina.', to: '/otras-jurisdicciones', ver: 'Ver todos' },
  { titulo: 'Fiscal y tarifaria', icono: 'tabla', texto: 'Accedé a los documentos completos de la Ordenanza Fiscal y Tarifaria de cada año.', to: '/fiscal-y-tarifaria', ver: 'Ver' },
  { titulo: 'Presupuestos', icono: 'balanza', texto: 'Brindamos acceso a datos para que los vecinos puedan conocer y supervisar nuestras acciones.', to: '/presupuestos', ver: 'Ver' },
  { titulo: 'Legislación de General Sarmiento', icono: 'portapapeles', texto: 'Encontrá la compilación oficial de las ordenanzas y el código de edificación del ex Partido de General Sarmiento.', to: '/general-sarmiento', ver: 'Ver todos' },
  { titulo: 'Obras públicas, edificación y planeamiento urbano', icono: 'edificio', texto: 'Encontrá los códigos de edificación y urbano, el plan de ordenamiento y las normas de obras públicas.', to: '/obras-y-planeamiento', ver: 'Ver todos' },
];

// Modos de "Buscar por:". Cada uno muestra su campo debajo de los botones
const MODOS = {
  palabra: { boton: 'Por Palabra', etiqueta: 'Palabra clave', placeholder: 'Ej.: habilitación, tasa, arbolado', ruta: (v) => `/normas?q=${encodeURIComponent(v)}` },
  boletin: { boton: 'Por Boletín', etiqueta: 'Filtrar por número, mes o año', placeholder: 'Ej.: 788, noviembre 2026', ruta: (v) => `/boletines?q=${encodeURIComponent(v)}` },
  numero: { boton: 'N° de Norma', etiqueta: 'Número de norma', placeholder: 'Ej.: 1005/08', ruta: (v) => `/normas?numero=${encodeURIComponent(v)}`, numerico: true },
};

function Tarjeta({ t }) {
  const contenido = (
    <>
      <div className="flex items-center gap-3">
        <span className="w-[34px] h-[34px] rounded-md bg-blue-light text-navy flex items-center justify-center shrink-0">
          <IconSvg paths={ICONOS[t.icono]} size={20} strokeWidth={1.9} />
        </span>
        <h2 className="m-0 text-[16px] font-bold text-navy leading-tight">{t.titulo}</h2>
      </div>
      <p className="m-0 mt-4 flex-1 text-[13.5px] text-ink leading-snug">{t.texto}</p>
      <span className="self-end mt-4 text-[12.5px] font-semibold text-navy group-hover:underline">{t.ver}</span>
    </>
  );
  const clase =
    'group bg-card rounded-md shadow-[0_2px_8px_rgba(0,0,0,0.12)] p-5 pb-4 min-h-[150px] flex flex-col no-underline text-inherit transition-all hover:shadow-card hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy';
  return t.to ? (
    <Link to={t.to} className={clase}>
      {contenido}
    </Link>
  ) : (
    <a href={t.href} className={clase}>
      {contenido}
    </a>
  );
}

export default function Home() {
  const [modo, setModo] = useState('');
  const [valor, setValor] = useState('');
  const navigate = useNavigate();

  usePagina();

  const v = valor.trim();
  // Resultados en vivo sólo al buscar por palabra
  const q = modo === 'palabra' ? v : '';
  const resultados = useMemo(() => (q ? filtrarNormas({ q }) : []), [q]);
  const m = MODOS[modo];

  function elegir(id) {
    setModo((actual) => (actual === id ? '' : id));
    setValor('');
  }

  function buscar(e) {
    e.preventDefault();
    if (v) navigate(m.ruta(v));
  }

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <section className="bg-card rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.10)] py-8 px-9 max-[620px]:px-4 max-[620px]:py-5">
        <PanelTitulo>Legislación municipal</PanelTitulo>
        <p className="m-0 text-[14px] text-ink leading-snug max-w-[520px]">
          Encontrá la versión actualizada de leyes, decretos, resoluciones y otras regulaciones del municipio de Malvinas
          Argentinas
        </p>

        <p id="buscar-por" className="m-0 mt-7 mb-2.5 text-[12.5px] text-ink">
          Buscar por:
        </p>
        <div role="group" aria-labelledby="buscar-por" className="flex flex-wrap gap-3 sm:gap-7">
          {Object.entries(MODOS).map(([id, mo]) => (
            <button
              key={id}
              type="button"
              onClick={() => elegir(id)}
              aria-pressed={modo === id}
              aria-controls={modo === id ? 'buscador' : undefined}
              className={`min-w-[120px] py-1.5 px-5 rounded-[4px] border-none cursor-pointer text-[13px] font-[inherit] transition-colors ${
                modo === id ? 'bg-navy text-white' : 'bg-[#E9E9E9] text-ink hover:bg-blue-light hover:text-navy'
              }`}
            >
              {mo.boton}
            </button>
          ))}
        </div>

        {m && (
          <form id="buscador" onSubmit={buscar} className="mt-5 max-w-[460px]">
            <label htmlFor="searchInput" className="block text-[13px] font-semibold text-navy mb-1.5">
              {m.etiqueta}
            </label>
            <div className="relative">
              <input
                id="searchInput"
                type="text"
                autoFocus
                inputMode={m.numerico ? 'numeric' : undefined}
                placeholder={m.placeholder}
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="w-full py-2.5 pl-4 pr-11 rounded-lg border-[1.5px] border-green text-sm transition-colors focus:border-green-dark placeholder:text-green-dark"
              />
              <button type="submit" aria-label="Buscar" className="absolute right-3 top-1/2 -translate-y-1/2 text-green bg-transparent border-none cursor-pointer p-0.5">
                <LupaIcon />
              </button>
            </div>
          </form>
        )}

        {/* Por Boletín: se ven todos, y se filtran mientras se escribe */}
        {modo === 'boletin' && (
          <Suspense fallback={<p className="mt-5 text-[13px] text-muted">Cargando boletines…</p>}>
            <ListaBoletines q={v} />
          </Suspense>
        )}

        {/* Para lectores de pantalla: anuncia cuántos resultados hay mientras se escribe */}
        <p className="sr-only" role="status" aria-live="polite">
          {q && (resultados.length ? `${resultados.length} normas coinciden con la búsqueda` : 'Sin coincidencias')}
        </p>

        {/* Resultados en vivo de la búsqueda por palabra */}
        {q && (
          <div className="mt-5 pt-4 border-t border-border">
            <div className="text-[13px] text-muted mb-3">
              {resultados.length > 0 ? (
                <>
                  <strong className="text-navy">{resultados.length}</strong> norma(s) coinciden con &quot;
                  <strong className="text-navy">{q}</strong>&quot;
                </>
              ) : (
                <>
                  Sin coincidencias para &quot;<strong className="text-navy">{q}</strong>&quot;
                </>
              )}
            </div>
            <ul className="list-none m-0 p-0">
              {resultados.slice(0, 5).map((n) => (
                <li key={n.id} className="py-1.5 pl-[18px] relative text-[13.5px] before:content-['→'] before:absolute before:left-0 before:text-blue before:font-bold">
                  <Link to={`/norma/${n.id}`} className="text-ink no-underline hover:text-link hover:underline">
                    <strong className="text-navy">{nombreNorma(n)}</strong> — <Resaltado texto={n.titulo} q={q} />
                  </Link>
                </li>
              ))}
            </ul>
            {resultados.length === 0 && (
              <Suspense fallback={null}>
                <SugerenciasBusqueda q={q} />
              </Suspense>
            )}
            {resultados.length > 5 && (
              <Link to={`/normas?q=${encodeURIComponent(q)}`} className="inline-block mt-2 text-link text-[13px] font-semibold no-underline hover:underline">
                Ver los {resultados.length} resultados →
              </Link>
            )}
          </div>
        )}
      </section>

      <div className="mt-6 grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
        {TARJETAS.map((t) => (
          <Tarjeta key={t.titulo} t={t} />
        ))}
      </div>
    </div>
  );
}
