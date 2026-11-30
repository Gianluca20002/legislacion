/* Capa de acceso a datos. Hoy lee los datos locales de src/data/normas.js (armados desde el Digesto);
   para conectar un backend (PHP/MySQL) basta con
   reemplazar estas funciones por llamadas fetch a la API. */
import { NORMAS, TEMAS, TIPOS, ESTADOS } from './data/normas';
import { BOLETINES } from './data/boletines';

export { TEMAS, TIPOS, ESTADOS };

export const tipoPorId = (id) => TIPOS.find((t) => t.id === id);
export const temaPorId = (id) => TEMAS.find((t) => t.id === id);

// Número sin puntos ni ceros a la izquierda, para comparar ("24.449" = "24449", "001" = "1")
const soloDigitos = (s) => String(s ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');

// Ordenadas de la más reciente a la más antigua (año, fecha de sanción si se cargó, y número); las que no tienen año, al final
export const normas = [...NORMAS].sort(
  (a, b) =>
    (b.anio ?? 0) - (a.anio ?? 0) ||
    (b.fecha ?? '').localeCompare(a.fecha ?? '') ||
    Number(soloDigitos(b.numero)) - Number(soloDigitos(a.numero))
);

export const normaPorId = (id) => normas.find((n) => n.id === id);

// Volúmenes del Boletín municipal, en orden de volumen
export const boletines = BOLETINES;

// Los Boletines Oficiales están en apiBoletines.js: es una lista larga que sólo se descarga en las páginas que la usan

export const anios = [...new Set(normas.map((n) => n.anio).filter(Boolean))].sort((a, b) => b - a);

// "N° 2761/2025", o "N° 24.449" si no se conoce el año
export const numeroNorma = (n) => `N° ${n.numero}${n.anio ? `/${n.anio}` : ''}`;

export function nombreNorma(n) {
  return `${tipoPorId(n.tipo)?.nombre ?? ''} ${numeroNorma(n)}`;
}

export function formatFecha(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Minúsculas y sin acentos, para que "transito" encuentre "Tránsito"
export function normalizar(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function textoBusqueda(n) {
  return normalizar(
    [
      nombreNorma(n),
      n.numero,
      soloDigitos(n.numero),
      n.titulo,
      n.resumen,
      temaPorId(n.tema)?.titulo,
      ...(n.palabras ?? []),
    ].join(' ')
  );
}

// Palabras buscadas, entendiendo cómo se suelen citar las normas:
// "Ord. N° 1.005/08" -> ["ord", "1005/08"]  ("1.005" = "1005", sin "N°"/"nro." ni signos sueltos)
export function terminos(q) {
  return normalizar(q)
    .replace(/(\d)\.(?=\d)/g, '$1')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\bn(?:ro|°|º)\.?\s*(?=\d)/g, ' ')
    .replace(/([a-z])\.(?=\d)/g, '$1 ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.,;:()"'¿?¡!-]+|[.,;:()"'¿?¡!-]+$/g, ''))
    .filter((t) => t && !/^(n|nro|n°|nº)$/.test(t));
}

// "1005", "1005/08" o "1005/2008"
const NUMERO = /^(\d+)(?:\/(\d{2}|\d{4}))?$/;

// Mismo número y, si se indicó, mismo año (de 2 o 4 cifras: "08" = 2008)
function coincideNumero(n, num, anio) {
  if (soloDigitos(n.numero) !== soloDigitos(num)) return false;
  if (!anio) return true;
  return anio.length === 4 ? n.anio === Number(anio) : n.anio % 100 === Number(anio);
}

// Un número se busca entero: "100" no encuentra la 1005, pero "2630/24" sí aparece en "Reglamentario de la Ordenanza 2630/24"
const numeroEnTexto = (txt, t) => new RegExp(`(^|\\D)${t}(\\D|$)`).test(txt);

function cumpleTermino(n, txt, t) {
  const m = t.match(NUMERO);
  if (!m) return txt.includes(t);
  return coincideNumero(n, m[1], m[2]) || numeroEnTexto(txt, t);
}

export function filtrarNormas({ q = '', tipo = '', tema = '', anio = '', estado = '', boletin = '', numero = '' }) {
  const terms = terminos(q);
  // El acceso "Por nro. de Norma" también acepta "1005/08" o "1.005"
  const nro = numero ? terminos(numero).join('').match(NUMERO) : null;
  const lista = normas.filter((n) => {
    if (tipo && n.tipo !== tipo) return false;
    if (tema && n.tema !== tema) return false;
    if (anio && String(n.anio) !== String(anio)) return false;
    if (estado && n.estado !== estado) return false;
    if (boletin && n.publicacion?.boletin !== String(boletin).trim()) return false;
    if (numero && !(nro && coincideNumero(n, nro[1], nro[2]))) return false;
    if (terms.length) {
      const txt = textoBusqueda(n);
      return terms.every((t) => cumpleTermino(n, txt, t));
    }
    return true;
  });

  // Si se buscó un número, primero las normas con ese número (y no las que solo lo mencionan)
  const numeros = terms.map((t) => t.match(NUMERO)).filter(Boolean);
  if (!numeros.length) return lista;
  const exacta = (n) => numeros.some((m) => coincideNumero(n, m[1], m[2]));
  return [...lista.filter(exacta), ...lista.filter((n) => !exacta(n))];
}

/* ---- Sugerencias para cuando una búsqueda no encuentra nada ---- */

// Palabras que aparecen en las normas (títulos, tipos, temas), para corregir errores de tipeo
const VOCABULARIO = [
  ...new Set(normas.flatMap((n) => textoBusqueda(n).split(/[^a-z]+/)).filter((p) => p.length >= 4)),
];

// Cantidad mínima de letras a cambiar, agregar o sacar para pasar de una palabra a otra (corta si supera `max`)
function distancia(a, b, max) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    for (let j = 1; j <= b.length; j++) {
      fila[j] = Math.min(prev[j] + 1, fila[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    if (Math.min(...fila) > max) return max + 1;
    prev = fila;
  }
  return prev[b.length];
}

// "abilitacion comersio" -> "habilitacion comercio", sólo si así se encuentra algo; si no, null
export function sugerirBusqueda(q, filtros = {}) {
  let cambio = false;
  const corregidos = terminos(q).map((t) => {
    if (t.length < 4 || NUMERO.test(t) || VOCABULARIO.some((p) => p.includes(t))) return t;
    const max = t.length >= 8 ? 2 : 1;
    let mejor = null;
    let dMin = max + 1;
    for (const p of VOCABULARIO) {
      if (Math.abs(p.length - t.length) > max) continue;
      const d = distancia(t, p, max);
      if (d < dMin) [mejor, dMin] = [p, d];
    }
    if (!mejor) return t;
    cambio = true;
    return mejor;
  });
  if (!cambio) return null;
  const sugerida = corregidos.join(' ');
  return filtrarNormas({ ...filtros, q: sugerida }).length ? sugerida : null;
}

// Normas que cumplen con alguna de las palabras buscadas (no con todas), las que cumplen más primero
export function coincidenciasParciales(q, filtros = {}) {
  const terms = terminos(q).filter((t) => t.length >= 3 || NUMERO.test(t));
  if (terms.length < 2) return [];
  return filtrarNormas({ ...filtros, q: '' })
    .map((n) => {
      const txt = textoBusqueda(n);
      return { n, cant: terms.filter((t) => cumpleTermino(n, txt, t)).length };
    })
    .filter((r) => r.cant > 0)
    .sort((a, b) => b.cant - a.cant)
    .map((r) => r.n);
}
