import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import { SECCIONES } from './data/secciones';

// El inicio viene incluido; el resto de las páginas se descarga recién cuando se abre
const Normas = lazy(() => import('./pages/Normas'));
const NormaDetalle = lazy(() => import('./pages/NormaDetalle'));
const Ayuda = lazy(() => import('./pages/Ayuda'));
const Boletines = lazy(() => import('./pages/Boletines'));
const Municipal = lazy(() => import('./pages/Municipal'));
const Servicios = lazy(() => import('./pages/Servicios'));
const Seccion = lazy(() => import('./pages/Seccion'));
// Panel de administración: se descarga solo al entrar a /admin
const Admin = lazy(() => import('./admin/Admin'));

// Mientras se descarga una página: ocupa lugar para que el footer no salte hacia arriba
function Cargando() {
  return (
    <div className="max-w-[1180px] mx-auto my-9 px-6 min-h-[60vh] text-center text-muted text-sm pt-16" role="status">
      Cargando…
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      {/* Primer elemento al usar Tab: salta el menú. Mueve el foco a mano, porque cambiar el #hash haría que
          ScrollToTop vuelva arriba */}
      <a
        href="#contenido"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenido')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-navy focus:text-white focus:font-semibold focus:py-2.5 focus:px-5 focus:rounded-md focus:no-underline"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Suspense fallback={<Cargando />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/normas" element={<Normas />} />
            <Route path="/norma/:id" element={<NormaDetalle />} />
            <Route path="/ayuda" element={<Ayuda />} />
            <Route path="/boletines" element={<Boletines />} />
            <Route path="/municipal" element={<Municipal />} />
            <Route path="/servicios" element={<Servicios />} />
            <Route path="/admin/*" element={<Admin />} />
            {Object.keys(SECCIONES).map((ruta) => (
              <Route key={ruta} path={ruta} element={<Seccion />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
