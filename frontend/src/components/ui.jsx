import IconSvg from './IconSvg';
import { icons, ICON_SIZES } from '../icons';
import { ESTADOS, normalizar, terminos } from '../api';

export function TemaIcono({ icon }) {
  return (
    <span className="w-10 h-10 rounded-[10px] bg-blue-light text-blue flex items-center justify-center shrink-0">
      {icons[icon] && <IconSvg paths={icons[icon]} size={ICON_SIZES[icon] || 28} strokeWidth={2.3} />}
    </span>
  );
}

export function EstadoBadge({ estado }) {
  const e = ESTADOS[estado];
  if (!e) return null;
  return (
    <span className={`inline-block text-[11.5px] font-bold uppercase tracking-wide rounded-full px-2.5 py-0.5 ${e.clase}`}>
      {e.nombre}
    </span>
  );
}

export function TipoBadge({ tipo }) {
  if (!tipo) return null;
  return (
    <span className={`inline-block text-[11.5px] font-bold uppercase tracking-wide text-white rounded-full px-2.5 py-0.5 ${tipo.color}`}>
      {tipo.nombre}
    </span>
  );
}

/* Resalta las palabras buscadas ignorando acentos y mayúsculas */
export function Resaltado({ texto, q }) {
  const terms = terminos(q);
  if (!terms.length) return texto;
  const norm = normalizar(texto);
  const marcas = new Array(texto.length).fill(false);
  for (const t of terms) {
    let i = norm.indexOf(t);
    while (i !== -1) {
      for (let k = i; k < i + t.length; k++) marcas[k] = true;
      i = norm.indexOf(t, i + t.length);
    }
  }
  const partes = [];
  let i = 0;
  while (i < texto.length) {
    const m = marcas[i];
    let j = i;
    while (j < texto.length && marcas[j] === m) j++;
    partes.push(
      m ? (
        <mark key={i} className="bg-mark text-inherit rounded-[2px] px-px">
          {texto.slice(i, j)}
        </mark>
      ) : (
        texto.slice(i, j)
      )
    );
    i = j;
  }
  return partes;
}

export const LupaIcon = ({ size = 17, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden="true" focusable="false">
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.6" y2="16.6" />
  </svg>
);

/* Título de la página (el <h1>), con ícono de balanza */
// `extra`: contenido opcional que va a la derecha del título
export function PanelTitulo({ children, extra }) {
  return (
    <div className="flex items-center gap-3 flex-wrap text-xl font-bold text-navy pb-4 mb-5 border-b border-[#BDBDBD]">
      <span className="w-11 h-11 border-[2.5px] border-navy rounded-full flex items-center justify-center text-navy shrink-0">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v18M7 21h10M5 7h14M12 4.5 5 7M12 4.5 19 7" />
          <path d="M5 7l-3 6a3 3 0 0 0 6 0z" />
          <path d="M19 7l-3 6a3 3 0 0 0 6 0z" />
        </svg>
      </span>
      <h1 className="m-0">{children}</h1>
      {extra && <div className="ml-auto">{extra}</div>}
    </div>
  );
}

export function SinResultados({ children = 'No encontramos normas que coincidan con tu búsqueda.' }) {
  return (
    <div className="text-center bg-card rounded-[14px] shadow-panel mt-5 py-[50px] px-5 text-muted text-sm">
      <LupaIcon size={34} className="text-border mb-2.5 inline-block" />
      <div>{children}</div>
    </div>
  );
}
