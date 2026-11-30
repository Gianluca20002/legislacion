import { Link, useLocation, useNavigate } from 'react-router-dom';

/* "← Volver": regresa a la página anterior del sitio (ej. de una norma al listado filtrado de donde se vino).
   Si se entró directo (un enlace compartido, Google), no hay página anterior del sitio: lleva a `inicio`. */
export default function Volver({ inicio = '/' }) {
  const location = useLocation();
  const navigate = useNavigate();
  // React Router le pone key "default" a la primera página que se abre en la pestaña
  const hayAnterior = location.key !== 'default';

  return (
    <Link
      to={inicio}
      onClick={(e) => {
        if (!hayAnterior || e.metaKey || e.ctrlKey || e.shiftKey) return; // Ctrl+clic: abre `inicio` en otra pestaña
        e.preventDefault();
        navigate(-1);
      }}
      className="inline-flex items-center gap-1.5 text-muted no-underline text-[13px] font-medium hover:text-link hover:underline"
    >
      ← Volver
    </Link>
  );
}
