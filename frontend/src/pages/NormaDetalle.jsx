import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { normaPorId, nombreNorma, formatFecha, temaPorId, tipoPorId } from '../api';
import { boletinesOficiales, pdfBoletin } from '../apiBoletines';
import { EstadoBadge, TipoBadge, TemaIcono, SinResultados } from '../components/ui';
import CtaNoEncontraste from '../components/CtaNoEncontraste';
import { usePagina } from '../usePagina';
import { metaNorma } from '../meta';
import Volver from '../components/Volver';

function SectionHeading({ children }) {
  return <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-navy mt-7 mb-3 first:mt-0">{children}</h2>;
}

function Dato({ label, children }) {
  if (!children) return null;
  return (
    <div className="py-2.5 border-b border-border last:border-b-0">
      <dt className="text-[11.5px] uppercase tracking-wide text-muted font-semibold">{label}</dt>
      <dd className="m-0 text-[13.5px] text-ink font-semibold">{children}</dd>
    </div>
  );
}

// "la Ordenanza N° 2630/2024 y el Decreto N° 15/2025", con enlaces a cada una
function NormasVigencia({ lista }) {
  return lista.map((n, i) => (
    <span key={n.id}>
      {i > 0 && (i === lista.length - 1 ? ' y ' : ', ')}
      <Link to={`/norma/${n.id}`} className="text-inherit underline hover:no-underline">
        {nombreNorma(n)}
      </Link>
    </span>
  ));
}

// Para los buscadores: el ámbito donde rige la norma, según quién la dictó
function jurisdiccion(origen = '') {
  if (origen.includes('Nación')) return 'Argentina';
  if (origen.includes('General Sarmiento')) return 'General Sarmiento, Provincia de Buenos Aires, Argentina';
  if (origen.includes('Provincia')) return 'Provincia de Buenos Aires, Argentina';
  return 'Malvinas Argentinas, Provincia de Buenos Aires, Argentina';
}

const FUERZA_LEGAL = { vigente: 'InForce', modificada: 'PartiallyInForce', derogada: 'NotInForce' };

/* Datos estructurados (schema.org/Legislation): le dicen a Google qué norma es, de qué tipo, dónde rige
   y si está vigente. No se ven en la página. */
function DatosEstructurados({ norma, tipo }) {
  const url = window.location.origin + window.location.pathname;
  const datos = {
    '@context': 'https://schema.org',
    '@type': 'Legislation',
    '@id': url,
    url,
    name: `${nombreNorma(norma)}: ${norma.titulo}`,
    legislationIdentifier: nombreNorma(norma),
    legislationType: tipo?.nombre,
    legislationJurisdiction: jurisdiccion(norma.origen),
    legislationDate: norma.fecha,
    datePublished: norma.publicacion?.fecha,
    legislationLegalForce: FUERZA_LEGAL[norma.estado] && `https://schema.org/${FUERZA_LEGAL[norma.estado]}`,
    legislationPassedBy: norma.origen && { '@type': 'Organization', name: norma.origen },
    description: norma.resumen,
    keywords: norma.palabras?.join(', '),
    inLanguage: 'es-AR',
    isPartOf: norma.volumenes?.map((v) => ({ '@type': 'Book', name: `Digesto Municipal, Vol. ${v.vol}: ${v.nombre}`, url: v.pdf })),
  };
  // "<" escapado para que un texto con "</script>" no pueda cerrar la etiqueta
  const json = JSON.stringify(datos).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

// Fórmula que va antes de los artículos. Si no se conoce quién la dictó (muchos decretos, resoluciones y
// disposiciones no tienen `origen`), sólo el verbo: "Decreta:", "Resuelve:", "Dispone:"
const VERBOS = { decreto: 'decreta', resolucion: 'resuelve', disposicion: 'dispone' };
function formulaArticulado(norma, tipo) {
  if (['ordenanza', 'ley', 'decreto-ley'].includes(tipo.id)) {
    const quien = norma.origen === 'Honorable Concejo Deliberante' ? 'El Honorable Concejo Deliberante' : norma.origen;
    const formula = `sanciona con fuerza de ${tipo.id === 'ordenanza' ? 'ordenanza' : 'ley'}:`;
    return quien ? `${quien} ${formula}` : formula.charAt(0).toUpperCase() + formula.slice(1);
  }
  const verbo = VERBOS[tipo.id] ?? 'dispone';
  return norma.origen ? `${norma.origen} ${verbo}:` : `${verbo.charAt(0).toUpperCase()}${verbo.slice(1)}:`;
}

const ORDINALES =['','1°', '2°', '3°', '4°', '5°', '6°', '7°', '8°', '9°'];
const numArticulo = (i) => ORDINALES[i] ?? `${i}`;

export default function NormaDetalle() {
  const { id } = useParams();
  const norma = normaPorId(id);
  const [copiado, setCopiado] = useState('');

  const meta = norma ? metaNorma(norma) : { titulo: 'Norma no encontrada' };
  usePagina(meta.titulo, meta.descripcion, { noindex: !norma });

  if (!norma) {
    return (
      <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6">
        <h1 className="sr-only">Norma no encontrada</h1>
        <SinResultados>La norma que buscás no existe o fue dada de baja.</SinResultados>
        <CtaNoEncontraste />
      </div>
    );
  }

  const tipo = tipoPorId(norma.tipo);
  const tema = temaPorId(norma.tema);
  const relacionadas = (norma.relacionadas ?? []).map(normaPorId).filter(Boolean);
  const vigenciaPor = (norma.vigenciaPor ?? []).map(normaPorId).filter(Boolean);
  const ultimo = norma.articulos?.length ?? 0;
  const textoCargado = ultimo > 0 || Boolean(norma.visto) || norma.considerando?.length > 0;
  // Un decreto puede aparecer en varios volúmenes con el mismo circuito: cada uno, una sola vez
  const circuitos = [...new Map((norma.circuitos ?? []).map((c) => [c.numero, c])).values()];
  const boletinPublicacion =
    norma.publicacion && boletinesOficiales.find((b) => b.tipo === 'Boletín' && b.numero === String(norma.publicacion.boletin));
  const pdfPublicacion = boletinPublicacion && pdfBoletin(boletinPublicacion);
  const hayBoletinesDelAnio = boletinesOficiales.some((b) => b.anio === norma.anio);

  // `copiado`: '' (nada), 'ok' o 'error' (navegador sin permiso para copiar: se avisa en vez de no hacer nada)
  function copiarEnlace() {
    const avisar = (estado) => {
      setCopiado(estado);
      setTimeout(() => setCopiado(''), 3000);
    };
    if (!navigator.clipboard) return avisar('error');
    navigator.clipboard.writeText(window.location.href).then(
      () => avisar('ok'),
      () => avisar('error')
    );
  }

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <DatosEstructurados norma={norma} tipo={tipo} />
      <div className="flex items-center justify-between flex-wrap gap-3 mb-3.5 print:hidden">
        <Volver inicio={`/normas?tema=${norma.tema}`} />
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={copiarEnlace}
            className="bg-white border border-border text-navy hover:bg-blue-light py-2 px-4 rounded-md text-[13px] font-semibold cursor-pointer font-[inherit]"
          >
            {copiado === 'ok' ? '¡Enlace copiado!' : 'Copiar enlace'}
          </button>
          {/* Aviso para lectores de pantalla, y en pantalla si no se pudo copiar */}
          <span role="status" aria-live="polite" className={copiado === 'error' ? 'self-center text-[12.5px] text-muted max-w-[220px] leading-snug' : 'sr-only'}>
            {copiado === 'ok' && 'Enlace copiado'}
            {copiado === 'error' && 'No se pudo copiar: copiá la dirección desde la barra del navegador.'}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-navy hover:bg-navy-dark text-white border-none py-2 px-4 rounded-md text-[13px] font-semibold cursor-pointer font-[inherit]"
          >
            Imprimir / PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_300px] gap-5 items-start max-[900px]:grid-cols-1 print:block">
        <article className="bg-card rounded-[14px] shadow-panel overflow-hidden">
          <div className="bg-navy text-white text-center font-bold text-[15px] py-3.5 px-5">{nombreNorma(norma)}</div>
          <div className="py-6 px-7 pb-8 max-[620px]:px-4">
            <div className="border-l-[3px] border-navy pl-3.5 mb-[26px]">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <TipoBadge tipo={tipo} />
                <EstadoBadge estado={norma.estado} />
              </div>
              <h1 className="text-[20px] font-bold text-navy m-0 mb-1.5 leading-tight">{norma.titulo}</h1>
              <p className="text-[13.5px] text-muted leading-relaxed m-0 max-w-[680px]">{norma.resumen}</p>
            </div>

            {norma.estado === 'derogada' && (
              <div className="bg-[#F6D5D5] text-[#9B2C2C] rounded-lg px-4 py-3 text-[13px] mb-6">
                <strong>Norma derogada{vigenciaPor.length > 0 && <> por <NormasVigencia lista={vigenciaPor} /></>}.</strong> Se conserva
                solo con fines de consulta histórica; no se encuentra vigente.
                {norma.vigenciaNota && <span className="block mt-1">{norma.vigenciaNota}</span>}
              </div>
            )}

            {norma.estado === 'modificada' && (
              <div className="bg-mark/50 text-[#7A5B00] rounded-lg px-4 py-3 text-[13px] mb-6">
                <strong>Norma modificada{vigenciaPor.length > 0 && <> por <NormasVigencia lista={vigenciaPor} /></>}.</strong> Sigue
                vigente, pero parte de su texto fue cambiado: consultá la versión actualizada en el Digesto.
                {norma.vigenciaNota && <span className="block mt-1">{norma.vigenciaNota}</span>}
              </div>
            )}

            {norma.estado === 'sin-verificar' && (
              <div className="bg-bg text-muted rounded-lg px-4 py-3 text-[13px] mb-6">
                <strong className="text-ink">Vigencia sin verificar.</strong> Esta norma figura en el Digesto Municipal, pero todavía no
                confirmamos si sigue vigente o si fue modificada o derogada. Antes de aplicarla, consultá el texto actualizado en el
                volumen del Digesto o en la Dirección de Legislación del Municipio.
              </div>
            )}

            {norma.estado === 'historica' && (
              <div className="bg-bg text-muted rounded-lg px-4 py-3 text-[13px] mb-6">
                <strong className="text-ink">Norma histórica.</strong> Corresponde a la emergencia sanitaria por COVID-19 y se conserva
                con fines de consulta.
              </div>
            )}

            {norma.visto && (
              <>
                <SectionHeading>Visto</SectionHeading>
                <p className="text-[13.5px] text-[#3A3A3D] leading-relaxed m-0">{norma.visto}</p>
              </>
            )}

            {norma.considerando?.length > 0 && (
              <>
                <SectionHeading>Considerando</SectionHeading>
                {norma.considerando.map((c, i) => (
                  <p key={i} className="text-[13.5px] text-[#3A3A3D] leading-relaxed m-0 mb-2">
                    {c}
                  </p>
                ))}
              </>
            )}

            {ultimo > 0 && (
              <>
                <SectionHeading>Articulado</SectionHeading>
                <p className="text-[12.5px] text-muted uppercase tracking-wide font-semibold m-0 mb-3">
                  {formulaArticulado(norma, tipo)}
                </p>
                <ol className="list-none m-0 p-0">
                  {norma.articulos.map((a, i) => (
                    <li key={i} id={`art-${i + 1}`} className="flex gap-3 py-3 border-b border-border last:border-b-0 scroll-mt-6">
                      <a
                        href={`#art-${i + 1}`}
                        className="shrink-0 w-[92px] text-[13px] font-bold text-navy no-underline hover:underline max-[480px]:w-[70px]"
                      >
                        Artículo {numArticulo(i + 1)}
                      </a>
                      <span className={`text-[13.5px] leading-relaxed ${i + 1 === ultimo ? 'text-muted' : 'text-ink'}`}>{a}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {circuitos.length > 0 && (
              <>
                <SectionHeading>Circuitos administrativos que aprueba</SectionHeading>
                <ul className="list-none m-0 p-0">
                  {circuitos.map((c) => (
                    <li key={c.numero} className="flex gap-3 py-2 border-b border-border last:border-b-0 text-[13.5px]">
                      <span className="shrink-0 w-[92px] font-bold text-navy max-[480px]:w-[70px]">Circuito {c.numero}</span>
                      <span className="text-ink">{c.nombre}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {norma.volumenes?.length > 0 && (
              <>
                <SectionHeading>{textoCargado ? 'Texto completo' : 'Texto de la norma'}</SectionHeading>
                <p className="text-[13.5px] text-[#3A3A3D] leading-relaxed m-0 mb-4">
                  {!textoCargado && 'El texto de esta norma todavía no está cargado en el sitio. '}
                  {textoCargado ? 'El texto actualizado de esta norma está publicado' : 'Podés leerlo completo'} en{' '}
                  {norma.volumenes.length > 1 ? 'estos volúmenes' : 'este volumen'} del Digesto Municipal:
                </p>
                <ul className="list-none m-0 p-0 flex flex-col gap-3">
                  {norma.volumenes.map((v) => (
                    <li key={v.vol} className="flex items-center gap-4 bg-bg rounded-[10px] p-3">
                      <img src={v.tapa} alt="" loading="lazy" className="w-[46px] shrink-0 aspect-[1024/1448] object-cover rounded-sm shadow-card" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-bold text-navy leading-snug">
                          Vol. {v.vol}: {v.nombre}
                        </div>
                        <div className="text-[12px] text-muted">Actualizado al {formatFecha(v.actualizado)}</div>
                      </div>
                      <a
                        href={v.pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Ver el Vol. ${v.vol}: ${v.nombre} (PDF, se abre en una pestaña nueva)`}
                        className="shrink-0 text-[13px] font-bold text-navy bg-white border-2 border-navy rounded-md py-1.5 px-4 no-underline transition-colors hover:bg-navy hover:text-white print:hidden"
                      >
                        VER PDF
                      </a>
                    </li>
                  ))}
                </ul>
                {!norma.publicacion && hayBoletinesDelAnio && (
                  <p className="text-[13px] text-muted m-0 mt-4 print:hidden">
                    ¿Buscás la publicación original?{' '}
                    <Link to={`/boletines?q=${norma.anio}`} className="text-link font-semibold no-underline hover:underline">
                      Revisá los Boletines Oficiales de {norma.anio} →
                    </Link>
                  </p>
                )}
              </>
            )}
          </div>
        </article>

        <aside className="flex flex-col gap-5 print:mt-6">
          <div className="bg-card rounded-[14px] shadow-panel py-4 px-5">
            <h2 className="m-0 mb-1 text-[14.5px] font-bold text-navy">Ficha de la norma</h2>
            <dl className="m-0">
              <Dato label="Tipo y número">{nombreNorma(norma)}</Dato>
              <Dato label="Fecha de sanción">{formatFecha(norma.fecha)}</Dato>
              <Dato label="Publicación">
                {norma.publicacion && (
                  <>
                    {pdfPublicacion ? (
                      <a href={pdfPublicacion} target="_blank" rel="noopener noreferrer" className="text-link no-underline hover:underline">
                        Boletín Oficial N° {norma.publicacion.boletin}
                      </a>
                    ) : (
                      `Boletín Oficial N° ${norma.publicacion.boletin}`
                    )}
                    {norma.publicacion.fecha && ` — ${formatFecha(norma.publicacion.fecha)}`}
                  </>
                )}
              </Dato>
              <Dato label="Año">{!norma.fecha && norma.anio}</Dato>
              <Dato label="Origen">{norma.origen}</Dato>
              <Dato label="Expediente">{norma.expediente}</Dato>
              <Dato label="Fuente">{norma.volumenes?.length > 0 && `Digesto Municipal, ${norma.volumenes.map((v) => `Vol. ${v.vol}`).join(', ')}`}</Dato>
            </dl>
          </div>

          {tema && (
            <Link
              to={`/normas?tema=${tema.id}`}
              className="bg-card rounded-[14px] shadow-panel py-4 px-5 flex items-center gap-3 no-underline transition-all hover:shadow-card hover:-translate-y-0.5 print:hidden"
            >
              <TemaIcono icon={tema.icon} />
              <span>
                <span className="block text-[11.5px] uppercase tracking-wide text-muted font-semibold">Tema</span>
                <span className="block text-[14px] font-bold text-navy">{tema.titulo}</span>
              </span>
            </Link>
          )}

          {norma.palabras?.length > 0 && (
            <div className="bg-card rounded-[14px] shadow-panel py-4 px-5 print:hidden">
              <h2 className="m-0 mb-3 text-[14.5px] font-bold text-navy">Palabras clave</h2>
              <div className="flex flex-wrap gap-2">
                {norma.palabras.map((p) => (
                  <Link
                    key={p}
                    to={`/normas?q=${encodeURIComponent(p)}`}
                    className="bg-blue-light text-navy rounded-full px-3 py-0.5 text-[12.5px] no-underline hover:bg-navy hover:text-white"
                  >
                    {p}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relacionadas.length > 0 && (
            <div className="bg-card rounded-[14px] shadow-panel py-4 px-5 print:hidden">
              <h2 className="m-0 mb-2 text-[14.5px] font-bold text-navy">Normas relacionadas</h2>
              <ul className="list-none m-0 p-0">
                {relacionadas.map((r) => (
                  <li
                    key={r.id}
                    className="text-[13px] py-1.5 pl-[18px] relative leading-snug before:content-['→'] before:absolute before:left-0 before:text-blue before:font-bold"
                  >
                    <Link to={`/norma/${r.id}`} className="text-ink no-underline hover:text-link hover:underline">
                      <strong className="block text-navy">{nombreNorma(r)}</strong>
                      {r.titulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <div className="print:hidden">
        <CtaNoEncontraste />
      </div>
    </div>
  );
}
