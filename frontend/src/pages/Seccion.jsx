import { Navigate, useLocation } from 'react-router-dom';
import PaginaEnlaces from '../components/PaginaEnlaces';
import { SECCIONES } from '../data/secciones';

// Páginas de documentos de las tarjetas del inicio: el contenido de cada una está en src/data/secciones.js
export default function Seccion() {
  const { pathname } = useLocation();
  const s = SECCIONES[pathname.replace(/\/+$/, '')];
  if (!s) return <Navigate to="/" replace />;
  return <PaginaEnlaces titulo={s.titulo} descripcion={s.descripcion} secciones={s.secciones} />;
}
