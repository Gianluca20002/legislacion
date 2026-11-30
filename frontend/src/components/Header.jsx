import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LupaIcon } from './ui';
import logo from '../assets/logo-mma.png';
import logoMalvinas from '../assets/logo-malvinas-argentinas-black.png';

function BalanzaIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v18M7 21h10M5 7h14M12 4.5 5 7M12 4.5 19 7" />
      <path d="M5 7l-3 6a3 3 0 0 0 6 0z" />
      <path d="M19 7l-3 6a3 3 0 0 0 6 0z" />
    </svg>
  );
}

function EdificioIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2 2 7v2h20V7zM4 10v8h3v-8zm6.5 0v8h3v-8zM17 10v8h3v-8zM2 19v3h20v-3z" />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

function CasaIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5M10 21v-6h4v6" />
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

// En pantallas chicas el menú se despliega en una lista, con un renglón por enlace
const navLinkClass =
  'flex items-center gap-2 py-1.5 px-0.5 text-[20px] font-semibold uppercase no-underline transition-colors hover:text-navy-dark max-[1000px]:py-3 max-[1000px]:text-[17px] max-[1000px]:border-b max-[1000px]:border-border max-[1000px]:last:border-b-0';

// Secciones del sitio que pertenecen a "Legislación"
const esLegislacion = (path) => ['/', '/normas', '/boletines', '/ayuda'].includes(path) || path.startsWith('/norma/');

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const { pathname } = location;
  // Clase y aria-current de cada enlace, según si es la sección en la que estamos
  const enlace = (activo) => ({ className: `${navLinkClass} ${activo ? 'text-navy-dark' : 'text-navy'}`, 'aria-current': activo ? 'page' : undefined });

  // Al cambiar de página el menú se cierra solo
  useEffect(() => {
    setAbierto(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!abierto) return;
    const onKeyDown = (e) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [abierto]);

  function handleSearchClick() {
    setAbierto(false);
    if (location.pathname === '/' || location.pathname === '/normas') {
      document.getElementById('searchInput')?.focus();
    } else {
      navigate('/normas', { state: { focusSearch: true } });
    }
  }

  return (
    <header className="bg-white text-navy border-b border-border flex items-center justify-between gap-4 py-3.5 px-8 max-[1000px]:flex-wrap max-[620px]:gap-3 max-[620px]:px-4">
      <div className="flex items-center gap-4 max-[620px]:gap-3">
        <Link to="/">
          <img src={logo} alt="Malvinas Argentinas Municipio" className="block h-[52px] w-auto max-[620px]:h-[40px]" />
        </Link>
        <img src={logoMalvinas} alt="Las Malvinas son argentinas" className="block h-[52px] w-auto max-[620px]:h-[40px]" />
      </div>

      <nav
        id="menu-principal"
        aria-label="Menú principal"
        className={`flex items-center gap-8 max-[1000px]:order-last max-[1000px]:w-full max-[1000px]:flex-col max-[1000px]:items-stretch max-[1000px]:gap-0 max-[1000px]:border-t max-[1000px]:border-border ${abierto ? '' : 'max-[1000px]:hidden'}`}
      >
        <a
          href="https://www.malvinasargentinas.gob.ar"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Portal Municipal (se abre en una pestaña nueva)"
          className={`${navLinkClass} text-navy`}
        >
          <CasaIcon />
          Portal municipal
        </a>
        <Link to="/" {...enlace(esLegislacion(pathname))}>
          <BalanzaIcon />
          Legislación
        </Link>
        <Link to="/municipal" {...enlace(pathname === '/municipal')}>
          <EdificioIcon />
          Municipal
        </Link>
        <Link to="/servicios" {...enlace(pathname === '/servicios')}>
          <MonitorIcon />
          Servicios online
        </Link>
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSearchClick}
          aria-label="Buscar normas"
          className="flex items-center gap-1.5 bg-search hover:bg-search-dark text-white font-semibold text-[15.5px] py-2.5 px-5 rounded-md border-none cursor-pointer max-[620px]:px-3"
        >
          <LupaIcon size={17} />
          <span className="max-[620px]:hidden">Buscar normas</span>
        </button>
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="menu-principal"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          className="min-[1001px]:hidden flex items-center justify-center w-11 h-11 rounded-md bg-transparent border-[1.5px] border-border text-navy cursor-pointer hover:bg-blue-light"
        >
          <MenuIcon abierto={abierto} />
        </button>
      </div>
    </header>
  );
}
