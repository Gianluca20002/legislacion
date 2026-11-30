import { Link } from 'react-router-dom';
import { PanelTitulo } from './ui';
import { usePagina } from '../usePagina';
import Volver from './Volver';

const botonClass =
  'text-[13px] font-bold text-navy border-2 border-navy rounded-md py-1 px-4 no-underline transition-colors hover:bg-navy hover:text-white';

// Cada item lleva `to` (ruta del sitio), `href` (se abre en otra pestaña) o `botones` ([{ texto, href }]) si tiene varios enlaces
function Tarjeta({ it }) {
  const botones = it.botones ?? [{ texto: it.to ? 'VER' : it.pdf ? 'VER PDF' : 'IR', to: it.to, href: it.href }];
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex flex-col transition-all hover:shadow-card hover:-translate-y-0.5">
      <h3 className="m-0 text-[15px] font-bold text-navy leading-snug">{it.titulo}</h3>
      <p className="m-0 mt-1 flex-1 text-[13px] text-muted leading-snug">{it.descripcion}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {botones.map((b) =>
          b.to ? (
            <Link key={b.to} to={b.to} className={botonClass}>
              {b.texto}
            </Link>
          ) : (
            <a
              key={b.href}
              href={b.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${it.titulo}: ${b.texto} (se abre en una pestaña nueva)`}
              className={botonClass}
            >
              {b.texto}
            </a>
          )
        )}
      </div>
    </div>
  );
}

// Página con secciones de tarjetas de enlaces (Municipal, Servicios online)
export default function PaginaEnlaces({ titulo, descripcion, secciones }) {
  usePagina(titulo, descripcion);

  return (
    <div className="max-w-[1180px] mx-auto my-9 mb-[60px] px-6 max-[620px]:px-4">
      <div className="mb-3.5">
        <Volver />
      </div>

      <div className="bg-card rounded-[14px] shadow-panel py-8 px-9 pb-10 max-[620px]:px-4 max-[620px]:py-5">
        <PanelTitulo>{titulo}</PanelTitulo>
        {secciones.map((s) => (
          <section key={s.titulo} className="mt-7 first-of-type:mt-0">
            <h2 className="m-0 mb-4 pb-1 text-[17px] font-extrabold text-navy-dark border-b-2 border-navy">{s.titulo}</h2>
            <div className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
              {s.items.map((it) => (
                <Tarjeta key={it.titulo} it={it} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
