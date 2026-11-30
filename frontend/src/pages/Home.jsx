import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TIPOS, boletines, normas, filtrarNormas, nombreNorma } from '../api';
import FilaNorma from '../components/FilaNorma';
import AccesosNorma from '../components/AccesosNorma';
import { Resaltado, LupaIcon, PanelTitulo, SinResultados } from '../components/ui';
import { usePagina } from '../usePagina';

// Sólo hace falta si una búsqueda no encuentra nada: se descarga recién entonces (trae la lista de Boletines Oficiales)
const SugerenciasBusqueda = lazy(() => import('../components/SugerenciasBusqueda'));

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  usePagina();

  const q = query.trim();
  const resultados = useMemo(() => (q ? filtrarNormas({ q }) : []), [q]);
  const ultimas = normas.slice(0, 5);

  function buscar(e) {
    e.preventDefault();
    if (q) navigate(`/normas?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <div className="bg-card rounded-[14px] shadow-panel py-8 px-9 pb-10 max-[620px]:px-4 max-[620px]:py-5">
        {/* Buscador principal */}
        <div className="bg-white shadow-[0_6px_18px_rgba(0,0,0,0.12)] rounded-xl p-6 max-[620px]:p-4">
          <PanelTitulo extra={<AccesosNorma />}>Legislación Municipal</PanelTitulo>

          <div className="grid grid-cols-[1fr_auto] gap-8 items-start max-[900px]:grid-cols-1">
            <div>
              <h2 className="m-0 mb-1.5 text-[15px] font-bold">¿Qué norma estás buscando?</h2>
              <p className="m-0 mb-4 text-[13.5px] text-muted leading-relaxed max-w-[640px]">
                Consultá las ordenanzas, decretos, resoluciones y leyes que integran el Digesto Municipal. Buscá por
                número (ej.: <em>Ord. 1005/08</em>), palabra clave o tema, o filtrá por tipo de norma y año.
              </p>
              <form onSubmit={buscar} className="relative max-w-[460px]">
                <input
                  id="searchInput"
                  type="text"
                  placeholder="Búsqueda de normas por palabra clave"
                  aria-label="Búsqueda de normas por palabra clave"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full py-3 pl-4 pr-11 rounded-lg border-[1.5px] border-green text-sm transition-colors focus:border-green-dark placeholder:text-green-dark"
                />
                <button type="submit" aria-label="Buscar" className="absolute right-3 top-1/2 -translate-y-1/2 text-green bg-transparent border-none cursor-pointer p-0.5">
                  <LupaIcon />
                </button>
              </form>
            </div>

            {/* Accesos por tipo de norma */}
            <div className="grid grid-cols-2 gap-3 min-w-[320px] max-[480px]:min-w-0">
              {TIPOS.map((t) => {
                const cant = normas.filter((n) => n.tipo === t.id).length;
                if (!cant) return null;
                return (
                  <Link
                    key={t.id}
                    to={`/normas?tipo=${t.id}`}
                    className={`${t.color} text-white rounded-xl px-4 py-3 no-underline transition-all hover:-translate-y-0.5 hover:shadow-card`}
                  >
                    <div className="text-[26px] font-extrabold leading-none">{cant}</div>
                    <div className="text-[13px] font-semibold mt-1">{t.plural}</div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Para lectores de pantalla: anuncia cuántos resultados hay mientras se escribe (tiene que existir antes
              de la búsqueda para que el cambio se anuncie) */}
          <p className="sr-only" role="status" aria-live="polite">
            {q && (resultados.length ? `${resultados.length} normas coinciden con la búsqueda` : 'Sin coincidencias')}
          </p>

          {/* Resultados en vivo */}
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
        </div>

        {/* Digestos municipales y normas sancionadas */}
        <h2 className="text-[17px] font-bold text-navy mt-9 mb-0">Digestos municipales y normas sancionadas</h2>
        <div className="mt-4 grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
          <Link
            to="/normas"
            className="bg-navy text-white rounded-xl py-5 px-5 no-underline transition-all hover:shadow-card hover:-translate-y-0.5 flex flex-col justify-between gap-3"
          >
            <div>
              <h3 className="m-0 text-[17px] font-bold">Normas sancionadas</h3>
              <p className="m-0 mt-1 text-[13px] text-white/80 leading-snug">Ordenanzas, decretos, resoluciones y leyes del Digesto Municipal.</p>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-[26px] font-extrabold leading-none">{normas.length}</span>
              <span className="text-[13px] font-semibold">Ver normas →</span>
            </div>
          </Link>
          {boletines.map((b) => (
            <div
              key={b.vol}
              className="bg-card border border-border rounded-xl p-4 transition-all hover:shadow-card hover:-translate-y-0.5 flex gap-4"
            >
              <img
                src={b.tapa}
                alt={`Tapa del Vol. ${b.vol}: ${b.nombre}`}
                loading="lazy"
                className="w-[64px] shrink-0 self-start aspect-[1024/1448] object-cover rounded-sm shadow-card bg-bg"
              />
              <div className="flex-1 min-w-0 flex flex-col">
                <span className="text-[11.5px] font-bold uppercase tracking-wide text-muted">Digesto · Vol. {b.vol}</span>
                <h3 className="m-0 mt-0.5 text-[14.5px] font-bold text-navy leading-snug flex-1">{b.nombre}</h3>
                <a
                  href={b.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver el digesto completo del Vol. ${b.vol}: ${b.nombre} (PDF, se abre en una pestaña nueva)`}
                  className="self-start mt-2 text-[13px] font-bold text-navy border-2 border-navy rounded-md py-1 px-4 no-underline transition-colors hover:bg-navy hover:text-white"
                >
                  VER
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Últimas publicadas */}
      <section className="bg-card rounded-[14px] shadow-panel overflow-hidden mt-5">
        <h2 className="m-0 bg-navy text-white text-center font-bold text-[15px] py-3.5 px-5">Normas más recientes</h2>
        <ul className="list-none m-0 py-5 px-[22px]">
          {ultimas.map((n) => (
            <FilaNorma key={n.id} norma={n} />
          ))}
        </ul>
        <div className="text-center pb-6">
          <Link to="/normas" className="bg-navy hover:bg-navy-dark text-white py-2.5 px-6 rounded-lg text-[13.5px] font-semibold no-underline">
            Ver todas las normas
          </Link>
        </div>
      </section>

      {normas.length === 0 && <SinResultados>Todavía no hay normas cargadas.</SinResultados>}
    </div>
  );
}
