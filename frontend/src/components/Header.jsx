import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LupaIcon } from './ui';
import logo from '../assets/logo-mma.png';

const WWW = 'https://www.malvinasargentinas.gob.ar/';
const WWW2 = 'https://www2.malvinasargentinas.gob.ar/';

/* Menús del encabezado. Cada enlace lleva `to` (página de este sitio) o `href` (otro sitio: se abre en otra pestaña) */
const MENUS = [
  {
    id: 'areas',
    titulo: 'Áreas de gestión',
    items: [
      { texto: 'Legislación municipal', to: '/' },
      { texto: 'Documentos municipales', to: '/municipal' },
      { texto: 'Obras públicas y planeamiento urbano', to: '/obras-y-planeamiento' },
      { texto: 'Mapa de estado (organigrama)', href: `${WWW2}apps/mapaestado/` },
      { texto: 'Portal municipal', href: WWW },
    ],
  },
  {
    id: 'tramites',
    titulo: 'Trámites y servicios',
    items: [
      { texto: 'Pagos online', href: 'https://pagosonline.malvinasargentinas.gob.ar/home' },
      { texto: 'Habilitá tu comercio', href: 'https://habilitaciones-vecino.malvinasargentinas.gob.ar/' },
      { texto: 'Guía de servicios', href: `${WWW2}apps/servicios/` },
      { texto: 'CV Online', href: `${WWW}app-laboral/index.php` },
      { texto: 'Todos los servicios online', to: '/servicios' },
    ],
  },
  {
    id: 'municipio',
    titulo: 'Mi municipio',
    items: [
      { texto: 'Boletín Oficial', to: '/boletines' },
      { texto: 'Digesto municipal', to: '/normas' },
      { texto: 'Presupuestos', to: '/presupuestos' },
      { texto: 'Cómo leer una norma', to: '/ayuda' },
      { texto: 'Portal municipal', href: WWW },
    ],
  },
];

function Flecha({ abierta }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform ${abierta ? 'rotate-180' : ''}`}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function MenuIcon({ abierto }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      {abierto ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
    </svg>
  );
}

const itemClass =
  'block py-2 px-4 text-[14px] text-ink no-underline hover:bg-blue-light hover:text-navy max-[1000px]:px-3 max-[1000px]:py-2.5';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false); // menú del celular
  const [menu, setMenu] = useState(''); // desplegable abierto
  const [q, setQ] = useState('');
  const navRef = useRef(null);

  // Al cambiar de página se cierra todo
  useEffect(() => {
    setAbierto(false);
    setMenu('');
  }, [location.pathname, location.search]);

  // Clic afuera o Escape cierran el desplegable (con Escape el foco vuelve a su botón)
  useEffect(() => {
    if (!menu && !abierto) return;
    function onClick(e) {
      if (navRef.current && !navRef.current.contains(e.target)) setMenu('');
    }
    function onKeyDown(e) {
      if (e.key !== 'Escape') return;
      if (menu) {
        document.getElementById(`boton-${menu}`)?.focus();
        setMenu('');
      } else setAbierto(false);
    }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menu, abierto]);

  function buscar(e) {
    e.preventDefault();
    const v = q.trim();
    if (!v) return;
    setQ('');
    navigate(`/normas?q=${encodeURIComponent(v)}`);
  }

  return (
    <header className="bg-white border-b border-border">
      <div className="max-w-[1180px] mx-auto flex items-center justify-between gap-6 py-2.5 px-6 max-[1000px]:flex-wrap max-[620px]:px-4">
        <Link to="/" className="shrink-0">
          <img src={logo} alt="Malvinas Argentinas Municipio — Inicio de Legislación" className="block h-[46px] w-auto max-[620px]:h-[40px]" />
        </Link>

        <nav
          ref={navRef}
          id="menu-principal"
          aria-label="Menú principal"
          className={`flex items-center gap-12 max-[1180px]:gap-6 max-[1000px]:order-last max-[1000px]:w-full max-[1000px]:flex-col max-[1000px]:items-stretch max-[1000px]:gap-0 max-[1000px]:border-t max-[1000px]:border-border ${abierto ? '' : 'max-[1000px]:hidden'}`}
        >
          {MENUS.map((m) => {
            const visible = menu === m.id;
            return (
              <div key={m.id} className="relative max-[1000px]:border-b max-[1000px]:border-border">
                <button
                  id={`boton-${m.id}`}
                  type="button"
                  onClick={() => setMenu(visible ? '' : m.id)}
                  aria-expanded={visible}
                  aria-controls={`menu-${m.id}`}
                  className="flex items-center gap-2 py-2 bg-transparent border-none cursor-pointer text-navy text-[12.5px] font-semibold uppercase tracking-wide font-[inherit] hover:text-navy-dark max-[1000px]:w-full max-[1000px]:justify-between max-[1000px]:py-3 max-[1000px]:text-[14px]"
                >
                  {m.titulo}
                  <Flecha abierta={visible} />
                </button>
                <ul
                  id={`menu-${m.id}`}
                  hidden={!visible}
                  className="list-none m-0 p-0 py-2 absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] min-w-[250px] bg-card border border-border rounded-[10px] shadow-dropdown z-30 max-[1000px]:static max-[1000px]:translate-x-0 max-[1000px]:shadow-none max-[1000px]:border-0 max-[1000px]:rounded-none max-[1000px]:pt-0"
                >
                  {m.items.map((it) => (
                    <li key={it.texto}>
                      {it.to ? (
                        <Link to={it.to} className={itemClass}>
                          {it.texto}
                        </Link>
                      ) : (
                        <a href={it.href} target="_blank" rel="noopener noreferrer" className={itemClass}>
                          {it.texto}
                          <span className="sr-only"> (se abre en una pestaña nueva)</span>
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <form role="search" onSubmit={buscar} className="relative">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar"
              aria-label="Buscar normas por palabra clave"
              className="w-[190px] max-[620px]:w-[150px] py-1.5 pl-3.5 pr-9 rounded-full bg-search border-none text-white text-[13px] placeholder:text-white focus:bg-search-dark [&::-webkit-search-cancel-button]:hidden"
            />
            <button type="submit" aria-label="Buscar" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white bg-transparent border-none cursor-pointer p-0.5 flex">
              <LupaIcon size={14} />
            </button>
          </form>
          <Link
            to="/admin"
            title="Panel de administración"
            className="whitespace-nowrap py-1.5 px-3.5 rounded-full bg-navy text-white text-[13px] font-semibold no-underline hover:bg-navy-dark"
          >
            Admin
          </Link>
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-controls="menu-principal"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            className="min-[1001px]:hidden flex items-center justify-center w-10 h-10 rounded-md bg-transparent border-[1.5px] border-border text-navy cursor-pointer hover:bg-blue-light"
          >
            <MenuIcon abierto={abierto} />
          </button>
        </div>
      </div>
    </header>
  );
}
