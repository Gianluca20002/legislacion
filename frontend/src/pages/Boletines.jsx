import { Fragment, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { boletinesOficiales, boletinesPorAnio, buscarBoletines, nombreBoletin, pdfBoletin } from '../apiBoletines';
import { LupaIcon, PanelTitulo, SinResultados } from '../components/ui';
import bannerBoletin from '../assets/banner-boletin.webp';
import { usePagina } from '../usePagina';
import { PAGINAS } from '../meta';
import Volver from '../components/Volver';

// "Noviembre 3" -> "3º semana del mes de noviembre"; "Junio" -> "mes de junio"
function semanaDe({ periodo, anio }) {
  const [mes, semana] = periodo.split(' ');
  return `${semana ? `${semana}º semana del ` : ''}mes de ${mes.toLowerCase()} de ${anio}`;
}

// El último Boletín Oficial con PDF (el primero de la lista): el banner se actualiza solo al sumar uno nuevo
const ULTIMO = boletinesOficiales.find((b) => b.tipo === 'Boletín' && pdfBoletin(b));

// Banner que va debajo del volumen indicado (en una sola columna, como en el teléfono, va debajo de volMovil)
const BANNER = {
  vol: '30',
  volMovil: '31',
  titulo: `Boletín Oficial Nº ${ULTIMO.numero}`,
  semana: semanaDe(ULTIMO),
  href: pdfBoletin(ULTIMO),
  alto: 300,
};

// "2026-01-07" -> "07/01/2026"
const fechaCorta = (iso) => iso.split('-').reverse().join('/');

// Altura aproximada de una tarjeta (en px), para repartirlas entre las dos columnas sin dejar huecos
function altoEstimado(b) {
  const lineas = (txt, porLinea) => Math.max(1, Math.ceil(txt.length / porLinea));
  const texto = b.contenido.length
    ? b.contenido.reduce((h, item) => h + lineas(item, 48) * 19 + 8, 0)
    : lineas(b.descripcion, 46) * 23;
  return lineas(`Vol. ${b.vol}: ${b.nombre}`, 40) * 22 + 22 + 32 + Math.max(271, texto);
}

// Reparte en orden: cada volumen va a la columna más corta
function repartir(lista, cols, volBanner) {
  const columnas = Array.from({ length: cols }, () => ({ alto: 0, items: [] }));
  for (const b of lista) {
    const c = columnas.reduce((min, col) => (col.alto < min.alto ? col : min));
    c.items.push(b);
    c.alto += altoEstimado(b) + 20 + (b.vol === volBanner ? BANNER.alto + 20 : 0);
  }
  return columnas.map((c) => c.items);
}

function useDosColumnas() {
  const consulta = '(min-width: 1001px)';
  const [dos, setDos] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const onChange = () => setDos(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return dos;
}

function TarjetaVolumen({ b }) {
  return (
    <article className="bg-card rounded-[14px] shadow-panel overflow-hidden">
      <header className="bg-navy text-white flex items-center justify-between gap-3 py-2.5 px-4">
        <h3 className="m-0 text-[16px] font-bold leading-snug">
          Vol. {b.vol}: {b.nombre}
        </h3>
        <span className="shrink-0 bg-white/15 rounded-md px-2 py-0.5 text-[12.5px] font-bold" title="Última actualización">
          {fechaCorta(b.actualizado)}
        </span>
      </header>

      <div className="flex gap-5 p-4 max-[480px]:flex-col">
        <div className="shrink-0 w-[150px] max-[480px]:w-[130px] max-[480px]:mx-auto flex flex-col gap-3">
          <img
            src={b.tapa}
            alt={`Tapa del Vol. ${b.vol}: ${b.nombre}`}
            loading="lazy"
            className="block w-full aspect-[1024/1448] object-cover rounded-sm shadow-card bg-bg"
          />
          <a
            href={b.pdf}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ver el digesto completo del Vol. ${b.vol}: ${b.nombre} (PDF, se abre en una pestaña nueva)`}
            className="block text-center text-[15px] font-bold text-navy bg-white border-2 border-navy rounded-md py-2.5 no-underline transition-colors hover:bg-navy hover:text-white"
          >
            VER
          </a>
        </div>

        {b.contenido.length > 0 ? (
          <ul className="list-none m-0 p-0 flex-1 min-w-0">
            {b.contenido.map((item) => (
              <li
                key={item}
                className="relative pl-4 py-1 text-[14px] text-ink leading-snug before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-[7px] before:h-[7px] before:bg-blue before:rounded-[1px]"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 flex-1 text-[14px] text-muted leading-relaxed">{b.descripcion}</p>
        )}
      </div>
    </article>
  );
}

export default function Boletines() {
  const [params, setParams] = useSearchParams();
  const id = params.get('boletin') ?? '';
  const q = params.get('q') ?? '';
  const [ayuda, setAyuda] = useState(false);
  // Boletín elegido en el desplegable: se muestra apenas se elige
  const elegido = boletinesOficiales.find((b) => b.id === id);
  const pdf = elegido && pdfBoletin(elegido);

  usePagina(PAGINAS['/boletines'].titulo, PAGINAS['/boletines'].descripcion);

  function setFiltro(clave, valor) {
    const next = new URLSearchParams(params);
    if (valor) next.set(clave, valor);
    else next.delete(clave);
    setParams(next, { replace: true });
  }

  const { boletines: boletinesQ, volumenes } = useMemo(() => buscarBoletines(q), [q]);
  const dosColumnas = useDosColumnas();
  const volBanner = dosColumnas ? BANNER.vol : BANNER.volMovil;
  const columnas = useMemo(() => repartir(volumenes, dosColumnas ? 2 : 1, volBanner), [volumenes, dosColumnas, volBanner]);

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <div className="mb-3.5">
        <Volver />
      </div>

      <div className="bg-card rounded-[14px] shadow-panel py-8 px-9 pb-8 max-[620px]:px-4 max-[620px]:py-5">
        <PanelTitulo>Digesto Municipal</PanelTitulo>
        <div className="flex items-center gap-2 flex-wrap pb-1 border-b-2 border-navy">
          <h2 className="m-0 text-[17.5px] font-extrabold text-navy-dark">Búsqueda de Boletines completos</h2>
          {/* Botón (no un title): así la ayuda se abre también con el dedo en el celular y con el teclado */}
          <button
            type="button"
            onClick={() => setAyuda((v) => !v)}
            aria-expanded={ayuda}
            aria-controls="ayuda-boletines"
            aria-label="Cómo buscar un boletín"
            className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-navy-dark hover:bg-navy text-white text-[13px] font-bold leading-none border-none cursor-pointer p-0 font-[inherit]"
          >
            i
          </button>
          {(id || q) && (
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="ml-auto bg-transparent border-none text-link font-semibold cursor-pointer p-0 hover:underline font-[inherit] text-[13.5px]"
            >
              Limpiar búsqueda ✕
            </button>
          )}
        </div>
        {ayuda && (
          <p id="ayuda-boletines" className="m-0 mt-3 text-[13.5px] text-muted leading-relaxed">
            Elegí el Boletín Oficial, Suplemento o Digesto que querés consultar (están ordenados por año y mes) y aparece
            abajo para abrirlo. También podés buscar por palabra clave, número, mes o año.
          </p>
        )}
        {/* La mitad izquierda mide lo mismo que la primera columna de tarjetas, así la palabra clave queda alineada con la segunda */}
        <div className="flex items-center gap-5 mt-5 flex-wrap max-[480px]:flex-col max-[480px]:items-stretch">
          <div className="shrink-0 w-[calc(50%-10px)] max-[1000px]:w-[340px] max-[480px]:w-full">
            <select
              value={id}
              onChange={(e) => setFiltro('boletin', e.target.value)}
              aria-label="Elegí un boletín"
              className="w-full py-3.5 px-4 rounded-md bg-[#F2F2F2] border border-[#BDBDBD] text-[15px] text-ink cursor-pointer focus:border-navy"
            >
              <option value="">Elegí un boletín…</option>
              {boletinesPorAnio.map(({ anio, items }) => (
                <optgroup key={anio} label={String(anio)}>
                  {items.map((b) => (
                    <option key={b.id} value={b.id}>
                      {nombreBoletin(b)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="relative flex-1 min-w-[240px] max-[480px]:min-w-0">
            <input
              type="text"
              placeholder="Búsqueda de boletines por palabra clave"
              aria-label="Búsqueda de boletines y digestos por palabra clave"
              value={q}
              onChange={(e) => setFiltro('q', e.target.value)}
              className="w-full py-3.5 pl-4 pr-11 rounded-md border-[1.5px] border-green text-[15px] transition-colors focus:border-green-dark placeholder:text-green-dark"
            />
            <LupaIcon className="absolute right-3.5 top-1/2 -translate-y-1/2 text-green pointer-events-none" />
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {q && `${boletinesQ.length} boletines y ${volumenes.length} volúmenes del Digesto coinciden con la búsqueda`}
        </p>

        {q && (
          <div className="mt-5">
            <div className="text-[13px] text-muted mb-2">
              <strong className="text-navy">{boletinesQ.length}</strong> boletín(es) y{' '}
              <strong className="text-navy">{volumenes.length}</strong> volumen(es) del Digesto coinciden con &quot;
              <strong className="text-navy">{q}</strong>&quot;
            </div>
            {boletinesQ.length > 0 && (
              <ul className="list-none m-0 p-0 max-h-[260px] overflow-y-auto border border-border rounded-[10px]">
                {boletinesQ.map((b) => {
                  const url = pdfBoletin(b);
                  return (
                    <li key={b.id} className="flex items-center justify-between gap-3 py-2 px-4 border-b border-border last:border-b-0 text-[14px]">
                      <span className="text-ink">{nombreBoletin(b)}</span>
                      {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Ver ${nombreBoletin(b)} (PDF, se abre en una pestaña nueva)`} className="shrink-0 text-link font-bold text-[13px] no-underline hover:underline">
                          VER PDF
                        </a>
                      ) : (
                        <span className="shrink-0 text-muted text-[12.5px]">No disponible en línea</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {elegido && (
          <div className="mt-5 bg-bg border border-border rounded-[10px] p-4 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-[12px] font-bold uppercase tracking-wide text-muted">{elegido.tipo}</div>
              <div className="text-[17px] font-bold text-navy-dark leading-snug">{nombreBoletin(elegido)}</div>
            </div>
            {pdf ? (
              <a
                href={pdf}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver ${nombreBoletin(elegido)} (PDF, se abre en una pestaña nueva)`}
                className="text-[15px] font-bold text-navy bg-white border-2 border-navy rounded-md py-2.5 px-6 no-underline transition-colors hover:bg-navy hover:text-white"
              >
                VER PDF
              </a>
            ) : (
              <span className="text-[13.5px] text-muted max-w-[300px]">
                Este documento no está disponible en línea. Consultalo en la Dirección de Legislación del Municipio.
              </span>
            )}
          </div>
        )}
      </div>

      {volumenes.length === 0 && <SinResultados>No encontramos volúmenes del Digesto que coincidan con tu búsqueda.</SinResultados>}

      <div className="mt-5 flex gap-5 items-start">
        {columnas.map((col, i) => (
          <div key={i} className="flex-1 min-w-0 flex flex-col gap-5">
            {col.map((b) => (
              <Fragment key={b.vol}>
                <TarjetaVolumen b={b} />
                {b.vol === volBanner && (
                  <a
                    href={BANNER.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${BANNER.titulo}, ${BANNER.semana}. Descargar PDF (se abre en una pestaña nueva)`}
                    className="relative block aspect-[2/1] rounded-[14px] overflow-hidden shadow-panel transition-all hover:-translate-y-0.5 hover:shadow-card no-underline"
                  >
                    <img src={bannerBoletin} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    {/* El texto va sobre la foto (no dentro de la imagen) para que siempre muestre el último boletín */}
                    <span className="absolute inset-x-0 bottom-0 flex flex-col items-center text-white font-bold uppercase text-center">
                      <span className="w-[86%] bg-black/85 border-b-4 border-green px-3 py-2.5 leading-tight">
                        <span className="block text-[clamp(17px,4.2vw,27px)] tracking-wide">{BANNER.titulo}</span>
                        <span className="block text-[clamp(12px,2.6vw,18px)]">{BANNER.semana}</span>
                      </span>
                      <span className="bg-black/85 px-6 py-2 mt-2 mb-3 text-[clamp(14px,3vw,20px)] font-semibold">Descargar PDF</span>
                    </span>
                  </a>
                )}
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
