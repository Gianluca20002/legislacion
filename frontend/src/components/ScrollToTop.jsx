import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Que el navegador no restaure solo la posición vieja (al recargar o volver atrás)
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

/* Toda página nueva arranca arriba de todo, con el menú a la vista.
   Única excepción: los links /#area-... del inicio, que bajan a esa área (lo maneja Home). */
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    if (pathname === '/' && hash) return;
    // 'instant' para que el scroll-behavior: smooth del CSS no deje la animación a medias
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search, hash]);

  return null;
}
