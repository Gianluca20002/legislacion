import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { TEMAS, TIPOS, ESTADOS, anios, normas, filtrarNormas, temaPorId, tipoPorId } from '../api';
import { LupaIcon, PanelTitulo, SinResultados, TemaIcono } from '../components/ui';
import FilaNorma from '../components/FilaNorma';
import CtaNoEncontraste from '../components/CtaNoEncontraste';
import SugerenciasBusqueda from '../components/SugerenciasBusqueda';
import { usePagina } from '../usePagina';
import { PAGINAS } from '../meta';
import Volver from '../components/Volver';

// Temas ordenados de mayor a menor cantidad de normas
const cantPorTema = (lista, id) => lista.filter((n) => n.tema === id).length;
const TEMAS_ORDENADOS = TEMAS.filter((t) => cantPorTema(normas, t.id) > 0).sort(
  (a, b) => cantPorTema(normas, b.id) - cantPorTema(normas, a.id)
);

// Solo los estados que tiene alguna norma, con su cantidad
const ESTADOS_USADOS = Object.entries(ESTADOS)
  .map(([id, e]) => [id, e, normas.filter((n) => n.estado === id).length])
  .filter(([, , cant]) => cant > 0);

const selectClass =
  'w-full py-2.5 px-3 rounded-lg border-[1.5px] border-border bg-white text-[13.5px] text-ink focus:border-navy cursor-pointer font-[inherit]';

export default function Normas() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();

  const filtros = {
    q: params.get('q') ?? '',
    tipo: params.get('tipo') ?? '',
    tema: params.get('tema') ?? '',
    anio: params.get('anio') ?? '',
    estado: params.get('estado') ?? '',
    boletin: params.get('boletin') ?? '',
    numero: params.get('numero') ?? '',
  };

  const resultados = useMemo(() => filtrarNormas(filtros), [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const tema = temaPorId(filtros.tema);
  const tipo = tipoPorId(filtros.tipo);
  const hayFiltros = Object.values(filtros).some(Boolean);

  useEffect(() => {
    if (location.state?.focusSearch) document.getElementById('searchInput')?.focus();
  }, [location.state]);

  usePagina(
    tema?.titulo ?? tipo?.plural ?? PAGINAS['/normas'].titulo,
    tema
      ? `Normas de ${tema.titulo.toLowerCase()} del Municipio de Malvinas Argentinas: ordenanzas, decretos, resoluciones y leyes del Digesto Municipal.`
      : PAGINAS['/normas'].descripcion
  );

  function setFiltro(clave, valor) {
    const next = new URLSearchParams(params);
    if (valor) next.set(clave, valor);
    else next.delete(clave);
    setParams(next, { replace: true });
  }

  // Agrupa por tema cuando no hay un tema elegido
  const grupos = useMemo(() => {
    if (filtros.tema) return [{ tema, items: resultados }];
    return TEMAS.map((t) => ({ tema: t, items: resultados.filter((n) => n.tema === t.id) }))
      .filter((g) => g.items.length)
      .sort((a, b) => b.items.length - a.items.length);
  }, [resultados, filtros.tema, tema]);

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <div className="mb-3.5">
        <Volver />
      </div>

      <div className="bg-card rounded-[14px] shadow-panel py-8 px-9 pb-8 max-[620px]:px-4 max-[620px]:py-5">
        <PanelTitulo>{tema ? tema.titulo : tipo ? tipo.plural : PAGINAS['/normas'].titulo}</PanelTitulo>

        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-3 max-[1000px]:grid-cols-2 max-[480px]:grid-cols-1">
          <div className="relative max-[1000px]:col-span-2 max-[480px]:col-span-1">
            <input
              id="searchInput"
              type="text"
              placeholder="Normas por palabra clave"
              aria-label="Búsqueda de normas por palabra clave"
              value={filtros.q}
              onChange={(e) => setFiltro('q', e.target.value)}
              className="w-full py-2.5 pl-4 pr-11 rounded-lg border-[1.5px] border-green text-sm transition-colors focus:border-green-dark placeholder:text-green-dark"
            />
            <LupaIcon className="absolute right-3.5 top-1/2 -translate-y-1/2 text-green pointer-events-none" />
          </div>
          <select aria-label="Tipo de norma" value={filtros.tipo} onChange={(e) => setFiltro('tipo', e.target.value)} className={selectClass}>
            <option value="">Todos los tipos</option>
            {TIPOS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.plural}
              </option>
            ))}
          </select>
          <select aria-label="Tema" value={filtros.tema} onChange={(e) => setFiltro('tema', e.target.value)} className={selectClass}>
            <option value="">Todos los temas</option>
            {TEMAS_ORDENADOS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.titulo}
              </option>
            ))}
          </select>
          <select aria-label="Año" value={filtros.anio} onChange={(e) => setFiltro('anio', e.target.value)} className={selectClass}>
            <option value="">Todos los años</option>
            {anios.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select aria-label="Estado" value={filtros.estado} onChange={(e) => setFiltro('estado', e.target.value)} className={selectClass}>
            <option value="">Cualquier estado</option>
            {ESTADOS_USADOS.map(([id, e, cant]) => (
              <option key={id} value={id}>
                {e.nombre} ({cant})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2 mt-4 text-[13px] text-muted">
          {/* Se anuncia en los lectores de pantalla cada vez que cambian la búsqueda o los filtros */}
          <span className="flex items-center gap-2 flex-wrap">
            <span role="status" aria-live="polite">
              <strong className="text-navy">{resultados.length}</strong> norma(s) encontrada(s)
            </span>
            {/* Filtros que no tienen un campo arriba (llegan desde "Por nro. de Norma" o un enlace): se muestran
                para que se sepa por qué la lista está filtrada, con una cruz para quitarlos */}
            {[
              ['numero', 'Número'],
              ['boletin', 'Boletín Oficial N°'],
            ]
              .filter(([clave]) => filtros[clave])
              .map(([clave, etiqueta]) => (
                <span key={clave} className="inline-flex items-center gap-1 bg-blue-light text-navy rounded-full pl-3 pr-1 py-0.5 font-semibold">
                  {etiqueta} {filtros[clave]}
                  <button
                    type="button"
                    onClick={() => setFiltro(clave, '')}
                    aria-label={`Quitar el filtro ${etiqueta} ${filtros[clave]}`}
                    className="w-5 h-5 rounded-full bg-transparent hover:bg-navy hover:text-white border-none cursor-pointer p-0 text-[12px] leading-none font-[inherit] text-navy"
                  >
                    ✕
                  </button>
                </span>
              ))}
          </span>
          {hayFiltros && (
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="bg-transparent border-none text-link font-semibold cursor-pointer p-0 hover:underline font-[inherit] text-[13px]"
            >
              Limpiar filtros ✕
            </button>
          )}
        </div>
      </div>

      {grupos.map(({ tema: t, items }) => (
        <section key={t?.id ?? 'todas'} className="bg-card rounded-[14px] shadow-panel overflow-hidden mt-5">
          <h2 className="m-0 bg-navy text-white font-bold text-[15px] py-3.5 px-5 flex items-center justify-center gap-2.5">
            {t?.titulo ?? 'Normas'}
            <span className="text-[12px] bg-white/15 rounded-full px-2 py-0.5">{items.length}</span>
          </h2>
          <ul className="list-none m-0 py-5 px-[22px] pb-[22px] max-[620px]:px-3">
            {items.map((n) => (
              <FilaNorma key={n.id} norma={n} q={filtros.q} />
            ))}
          </ul>
        </section>
      ))}

      {resultados.length === 0 && (
        <SinResultados>
          No encontramos normas que coincidan con tu búsqueda.
          <SugerenciasBusqueda q={filtros.q} filtros={{ ...filtros, q: '' }} className="inline-flex mt-4 max-w-[600px]" />
        </SinResultados>
      )}

      {!filtros.tema && !filtros.q && (
        <div className="bg-card rounded-[14px] shadow-panel mt-5 py-6 px-6">
          <h2 className="m-0 mb-4 text-[15px] font-bold text-navy">Explorá por tema</h2>
          <div className="flex flex-wrap gap-2.5">
            {TEMAS_ORDENADOS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFiltro('tema', t.id)}
                className="flex items-center gap-2 bg-bg hover:bg-blue-light border-none rounded-lg py-1.5 pl-1.5 pr-3 cursor-pointer text-[13px] text-navy font-semibold font-[inherit]"
              >
                <span className="scale-75 -m-1">
                  <TemaIcono icon={t.icon} />
                </span>
                {t.titulo}
              </button>
            ))}
          </div>
        </div>
      )}

      <CtaNoEncontraste />
    </div>
  );
}
