import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LupaIcon } from './ui';

function LibroIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 2h13a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.5a1.5 1.5 0 0 0 0 3H20v1H6.5A3.5 3.5 0 0 1 3 18.5V5a3 3 0 0 1 3-3zm2 4v1.5h8V6H8zm0 3v1.5h8V9H8z" />
    </svg>
  );
}

function MartilloIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9.6 1.9l6.5 6.5-2.1 2.1-1.1-1.1-2.8 2.8 1.1 1.1-2.1 2.1L2.6 9l2.1-2.1 1.1 1.1 2.8-2.8-1.1-1.1zM12.5 13.6l1.4-1.4 7.8 7.8a1 1 0 0 1 0 1.4 1 1 0 0 1-1.4 0z" />
    </svg>
  );
}

const linkClass =
  'flex items-center gap-2 py-1.5 px-0.5 text-[19px] font-semibold uppercase bg-transparent border-none cursor-pointer no-underline transition-colors hover:text-navy-dark';

// Accesos "Por Boletín" y "Por nro. de Norma", al lado del título Legislación Municipal
export default function AccesosNorma() {
  const [abierto, setAbierto] = useState(false);
  const [numero, setNumero] = useState('');
  const ref = useRef(null);
  const botonRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setAbierto(false);
    }
    // Con Escape se cierra y el foco vuelve al botón, para que quien usa teclado no quede perdido
    function onKeyDown(e) {
      if (e.key !== 'Escape' || !ref.current?.contains(document.activeElement)) return;
      setAbierto(false);
      botonRef.current?.focus();
    }
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  function buscarNumero(e) {
    e.preventDefault();
    const n = numero.trim();
    if (!n) return;
    setAbierto(false);
    setNumero('');
    navigate(`/normas?numero=${encodeURIComponent(n)}`);
  }

  return (
    <div className="flex items-center gap-6 flex-wrap text-navy">
      <Link to="/boletines" className={`${linkClass} text-navy`}>
        <LibroIcon />
        Por Boletín
      </Link>
      <div ref={ref} className="relative">
        <button
          ref={botonRef}
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls={abierto ? 'menu-numero' : undefined}
          className={`${linkClass} ${abierto ? 'text-navy-dark' : 'text-navy'}`}
        >
          <MartilloIcon />
          Por nro. de Norma
        </button>
        {abierto && (
          <form
            id="menu-numero"
            onSubmit={buscarNumero}
            className="absolute top-[calc(100%+10px)] right-0 max-[620px]:right-auto max-[620px]:left-0 w-[260px] bg-card border border-border rounded-[10px] shadow-dropdown p-3 z-20 normal-case font-normal"
          >
            <label htmlFor="numeroNorma" className="block text-[13px] font-semibold text-navy mb-2">
              Número de norma
            </label>
            <div className="flex gap-2">
              <input
                id="numeroNorma"
                type="text"
                inputMode="numeric"
                autoFocus
                placeholder="Ej.: 1005/08"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                className="flex-1 min-w-0 py-2 px-3 rounded-lg border-[1.5px] border-green text-sm focus:border-green-dark placeholder:text-green-dark"
              />
              <button
                type="submit"
                aria-label="Buscar norma por número"
                className="flex items-center bg-search hover:bg-search-dark text-white px-3 rounded-md border-none cursor-pointer"
              >
                <LupaIcon size={16} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
