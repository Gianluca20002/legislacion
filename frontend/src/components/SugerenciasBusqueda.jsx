import { Link } from 'react-router-dom';
import { coincidenciasParciales, filtrarNormas, nombreNorma, sugerirBusqueda } from '../api';
import { buscarBoletines } from '../apiBoletines';

const linkClass = 'text-link font-semibold no-underline hover:underline';

// URL de /normas con la búsqueda `q` y los demás filtros que ya estaban elegidos
function urlNormas(q, filtros) {
  const params = new URLSearchParams(Object.entries({ ...filtros, q }).filter(([, v]) => v));
  return `/normas?${params}`;
}

/* Qué probar cuando una búsqueda de normas no encontró nada: corregir la palabra, quitar filtros,
   ver normas que coinciden con algunas de las palabras o buscar en los Boletines y el Digesto */
export default function SugerenciasBusqueda({ q, filtros = {}, className = '' }) {
  const conFiltros = Object.values(filtros).some(Boolean);
  const sugerida = q && sugerirBusqueda(q, filtros);
  const sinFiltros = q && conFiltros ? filtrarNormas({ q }).length : 0;
  const parciales = q ? coincidenciasParciales(q, filtros).slice(0, 3) : [];
  const { boletines, volumenes } = q ? buscarBoletines(q) : { boletines: [], volumenes: [] };
  const enBoletines = boletines.length + volumenes.length;

  const opciones = [
    sugerida && (
      <li key="sugerida">
        ¿Quisiste decir{' '}
        <Link to={urlNormas(sugerida, filtros)} className={linkClass}>
          {sugerida}
        </Link>
        ?
      </li>
    ),
    sinFiltros > 0 && (
      <li key="sin-filtros">
        Hay {sinFiltros} norma(s) con &quot;{q}&quot; si{' '}
        <Link to={urlNormas(q, {})} className={linkClass}>
          quitás los filtros
        </Link>
        .
      </li>
    ),
    !q && conFiltros && <li key="filtros">Probá quitando alguno de los filtros elegidos.</li>,
    parciales.length > 0 && (
      <li key="parciales">
        Normas que coinciden con algunas de las palabras:
        <ul className="list-none m-0 mt-1 p-0">
          {parciales.map((n) => (
            <li key={n.id} className="py-0.5 pl-[18px] relative before:content-['→'] before:absolute before:left-0 before:text-blue before:font-bold">
              <Link to={`/norma/${n.id}`} className="text-ink no-underline hover:text-link hover:underline">
                <strong className="text-navy">{nombreNorma(n)}</strong> — {n.titulo}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    ),
    enBoletines > 0 && (
      <li key="boletines">
        <Link to={`/boletines?q=${encodeURIComponent(q)}`} className={linkClass}>
          Buscar &quot;{q}&quot; en los Boletines Oficiales y el Digesto
        </Link>{' '}
        ({enBoletines} resultado{enBoletines === 1 ? '' : 's'}).
      </li>
    ),
  ].filter(Boolean);

  if (!opciones.length) return null;

  return <ul className={`list-none m-0 p-0 flex flex-col gap-2 text-left text-[13.5px] text-ink ${className}`}>{opciones}</ul>;
}
