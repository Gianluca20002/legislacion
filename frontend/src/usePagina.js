import { useEffect } from 'react';
import { recortar, tituloCompleto } from './meta';

// La descripción general es la de index.html
const DESCRIPCION = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';

// Crea la etiqueta del <head> si no existe y le pone el valor
function etiqueta(tag, atributo, clave, propiedad, valor) {
  let el = document.head.querySelector(`${tag}[${atributo}="${clave}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(atributo, clave);
    document.head.appendChild(el);
  }
  el.setAttribute(propiedad, valor);
}

/* Título, descripción y URL canónica de la página, para Google y el título de la pestaña. Los títulos y
   descripciones están en meta.js; el build los escribe también en el HTML de cada página (vista previa de
   WhatsApp y Facebook). `titulo` vacío = el inicio. `noindex`: páginas que Google no debe guardar. */
export function usePagina(titulo, descripcion, { noindex = false } = {}) {
  useEffect(() => {
    const t = tituloCompleto(titulo);
    const d = recortar(descripcion || DESCRIPCION);
    // Sin los filtros del buscador (?q=, ?tema=...): son la misma página para Google
    const url = window.location.origin + window.location.pathname;

    document.title = t;
    etiqueta('meta', 'name', 'description', 'content', d);
    etiqueta('meta', 'name', 'robots', 'content', noindex ? 'noindex' : 'index, follow');
    etiqueta('meta', 'property', 'og:title', 'content', t);
    etiqueta('meta', 'property', 'og:description', 'content', d);
    etiqueta('meta', 'property', 'og:url', 'content', url);
    etiqueta('link', 'rel', 'canonical', 'href', url);
  }, [titulo, descripcion, noindex]);
}
