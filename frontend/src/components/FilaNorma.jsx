import { Link } from 'react-router-dom';
import { formatFecha, numeroNorma, tipoPorId } from '../api';
import { EstadoBadge, TipoBadge, Resaltado } from './ui';

export default function FilaNorma({ norma: n, q = '' }) {
  return (
    <li className="bg-bg rounded-[10px] flex items-center justify-between gap-4 py-4 px-5 mb-3.5 last:mb-0 max-[620px]:flex-wrap">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <TipoBadge tipo={tipoPorId(n.tipo)} />
          <span className="text-[13px] font-bold text-navy">{numeroNorma(n)}</span>
          <EstadoBadge estado={n.estado} />
          {n.fecha && <span className="text-[12px] text-muted">· {formatFecha(n.fecha)}</span>}
        </div>
        <span className="block font-bold text-[14.5px] text-navy mb-1">
          <Resaltado texto={n.titulo} q={q} />
        </span>
        <span className="block text-[12.5px] text-muted leading-relaxed">
          <Resaltado texto={n.resumen} q={q} />
        </span>
      </div>
      <Link
        to={`/norma/${n.id}`}
        className="shrink-0 text-xs font-semibold text-white bg-navy hover:bg-navy-dark py-[9px] px-5 rounded-md no-underline whitespace-nowrap"
      >
        Ver norma
      </Link>
    </li>
  );
}
