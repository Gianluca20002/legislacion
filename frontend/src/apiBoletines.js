/* Boletines Oficiales, suplementos y digestos. Va aparte de api.js porque es una lista larga (casi 800):
   así sólo se descarga en las páginas que la usan (Boletines, detalle de norma y sugerencias de búsqueda). */
import { BOLETINES_OFICIALES, pdfBoletin } from './data/boletinesOficiales';
import { boletines, normalizar } from './api';

// Agrupados por año (del más nuevo al más viejo)
export const boletinesOficiales = BOLETINES_OFICIALES;
export const boletinesPorAnio = [...new Set(BOLETINES_OFICIALES.map((b) => b.anio))]
  .sort((a, b) => b - a)
  .map((anio) => ({ anio, items: BOLETINES_OFICIALES.filter((b) => b.anio === anio) }));
export { pdfBoletin };

// "Boletín 783 - (Octubre 2 / 2026)", "Suplemento - (Junio / 2003)"
export function nombreBoletin(b) {
  return `${b.tipo}${b.numero ? ` ${b.numero}` : ''} - (${b.periodo} / ${b.anio})`;
}

// Palabra clave en Boletines: boletines por número, tipo, mes y año, y volúmenes del Digesto por nombre y contenido
export function buscarBoletines(q) {
  const terms = normalizar(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return { boletines: [], volumenes: boletines };
  const coincide = (txt) => terms.every((t) => normalizar(txt).includes(t));
  return {
    boletines: boletinesOficiales.filter((b) => coincide(`${nombreBoletin(b)} boletin`)),
    volumenes: boletines.filter((b) =>
      coincide(`vol ${b.vol} ${b.vol.replace(' ', '')} ${b.nombre} ${b.descripcion} ${b.contenido.join(' ')}`)
    ),
  };
}
