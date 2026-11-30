import { Link } from 'react-router-dom';
import { TIPOS, ESTADOS } from '../api';
import { PanelTitulo, TipoBadge, EstadoBadge } from '../components/ui';
import CtaNoEncontraste from '../components/CtaNoEncontraste';
import { usePagina } from '../usePagina';
import { PAGINAS } from '../meta';
import Volver from '../components/Volver';

const PARTES = [
  { titulo: 'Visto', texto: 'Indica el expediente, proyecto o antecedente que da origen a la norma.' },
  { titulo: 'Considerando', texto: 'Explica los motivos y fundamentos por los que se dicta.' },
  { titulo: 'Articulado', texto: 'Es la parte obligatoria: cada artículo establece qué se dispone.' },
  { titulo: 'Anexos', texto: 'Planillas, mapas o textos extensos que forman parte de la norma.' },
];

export default function Ayuda() {
  usePagina(PAGINAS['/ayuda'].titulo, PAGINAS['/ayuda'].descripcion);

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <div className="mb-3.5">
        <Volver />
      </div>
      <div className="bg-card rounded-[14px] shadow-panel py-8 px-9 pb-10 max-[620px]:px-4">
        <PanelTitulo>Cómo leer una norma</PanelTitulo>

        <h2 className="text-[15px] font-bold text-navy mt-0 mb-3">Tipos de norma</h2>
        <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
          {TIPOS.map((t) => (
            <Link key={t.id} to={`/normas?tipo=${t.id}`} className="bg-bg rounded-[10px] py-4 px-5 no-underline hover:shadow-card transition-shadow">
              <TipoBadge tipo={t} />
              <p className="text-[13.5px] text-ink m-0 mt-2 leading-relaxed">{t.desc}</p>
            </Link>
          ))}
        </div>

        <h2 className="text-[15px] font-bold text-navy mt-8 mb-3">Partes de una norma</h2>
        <ol className="list-none m-0 p-0 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[480px]:grid-cols-1">
          {PARTES.map((p, i) => (
            <li key={p.titulo} className="border border-border rounded-xl py-4 px-5">
              <span className="w-8 h-8 rounded-full bg-navy text-white font-bold flex items-center justify-center mb-2">{i + 1}</span>
              <strong className="block text-navy text-[14px]">{p.titulo}</strong>
              <span className="text-[13px] text-muted leading-relaxed">{p.texto}</span>
            </li>
          ))}
        </ol>

        <h2 className="text-[15px] font-bold text-navy mt-8 mb-3">Estado de vigencia</h2>
        <ul className="list-none m-0 p-0">
          <li className="flex items-center gap-3 py-2">
            <EstadoBadge estado="vigente" />
            <span className="text-[13.5px]">Se aplica actualmente.</span>
          </li>
          <li className="flex items-center gap-3 py-2">
            <EstadoBadge estado="modificada" />
            <span className="text-[13.5px]">Sigue vigente, pero alguno de sus artículos fue cambiado por otra norma.</span>
          </li>
          <li className="flex items-center gap-3 py-2">
            <EstadoBadge estado="derogada" />
            <span className="text-[13.5px]">Dejó de tener efecto; se publica solo como referencia histórica.</span>
          </li>
          <li className="flex items-center gap-3 py-2">
            <EstadoBadge estado="historica" />
            <span className="text-[13.5px]">Norma de emergencia o transitoria que ya cumplió su objetivo (por ejemplo, las del COVID-19).</span>
          </li>
          <li className="flex items-center gap-3 py-2">
            <EstadoBadge estado="sin-verificar" />
            <span className="text-[13.5px]">
              Figura en el Digesto, pero todavía no confirmamos si sigue vigente. Consultá el texto actualizado antes de aplicarla.
            </span>
          </li>
        </ul>
        <p className="text-[12.5px] text-muted mt-6 mb-0">
          {Object.keys(ESTADOS).length} estados posibles. Ante cualquier duda, el texto publicado en el Boletín Oficial municipal es el
          válido.
        </p>
      </div>
      <CtaNoEncontraste />
    </div>
  );
}
