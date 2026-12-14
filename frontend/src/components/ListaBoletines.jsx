import { useMemo } from 'react';
import { boletinesPorAnio, nombreBoletin, pdfBoletin } from '../apiBoletines';
import { normalizar } from '../api';

/* Todos los Boletines Oficiales, suplementos y digestos, agrupados por año, para el botón "Por Boletín" del inicio.
   `q` filtra la lista mientras se escribe (por número, tipo, mes o año). */
export default function ListaBoletines({ q = '' }) {
  const grupos = useMemo(() => {
    const terms = normalizar(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return boletinesPorAnio;
    const coincide = (b) => {
      const txt = normalizar(`${nombreBoletin(b)} boletin`);
      return terms.every((t) => txt.includes(t));
    };
    return boletinesPorAnio.map((g) => ({ ...g, items: g.items.filter(coincide) })).filter((g) => g.items.length);
  }, [q]);
  const total = grupos.reduce((s, g) => s + g.items.length, 0);

  return (
    <div className="mt-5 pt-4 border-t border-border">
      <p className="m-0 mb-3 text-[13px] text-muted" role="status" aria-live="polite">
        {total ? (
          <>
            <strong className="text-navy">{total}</strong> {q.trim() ? 'boletines coinciden' : 'boletines publicados'}
          </>
        ) : (
          'No hay boletines que coincidan con la búsqueda.'
        )}
      </p>
      {total > 0 && (
        <div className="max-h-[440px] overflow-y-auto border border-border rounded-lg" tabIndex={0} aria-label="Lista de Boletines Oficiales">
          {grupos.map(({ anio, items }) => (
            <section key={anio}>
              <h3 className="m-0 sticky top-0 bg-blue-light text-navy text-[13px] font-bold py-1.5 px-4">{anio}</h3>
              <ul className="list-none m-0 p-0 grid grid-cols-2 max-[620px]:grid-cols-1">
                {items.map((b) => {
                  const pdf = pdfBoletin(b);
                  const nombre = nombreBoletin(b);
                  return (
                    <li key={b.id} className="border-b border-border">
                      {pdf ? (
                        <a
                          href={pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${nombre} (PDF, se abre en una pestaña nueva)`}
                          className="flex items-center justify-between gap-3 py-2 px-4 text-[13.5px] text-ink no-underline hover:bg-bg hover:text-link"
                        >
                          {nombre}
                          <span className="text-[11.5px] font-bold text-navy shrink-0">PDF</span>
                        </a>
                      ) : (
                        <span className="flex items-center justify-between gap-3 py-2 px-4 text-[13.5px] text-muted">
                          {nombre}
                          <span className="text-[11.5px] shrink-0">Sin PDF</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
