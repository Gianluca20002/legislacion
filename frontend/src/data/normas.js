/* Normas reales del Municipio, armadas a partir del contenido de cada volumen del Digesto Municipal
   (src/data/boletines.js, tomado de los índices de los PDF oficiales). Para sumar o corregir una norma,
   editá el `contenido` del volumen correspondiente: este archivo la reconoce sola.
   El texto completo de cada norma está en el PDF del volumen donde aparece. */
import { BOLETINES } from './boletines.js';

export const TIPOS = [
  { id: 'ordenanza', nombre: 'Ordenanza', plural: 'Ordenanzas', color: 'bg-areas', desc: 'Normas sancionadas por el Honorable Concejo Deliberante.' },
  { id: 'decreto', nombre: 'Decreto', plural: 'Decretos', color: 'bg-tramites', desc: 'Actos administrativos del Departamento Ejecutivo y decretos reglamentarios.' },
  { id: 'resolucion', nombre: 'Resolución', plural: 'Resoluciones', color: 'bg-municipio', desc: 'Disposiciones de ministerios, secretarías y del Concejo.' },
  { id: 'disposicion', nombre: 'Disposición', plural: 'Disposiciones', color: 'bg-blue', desc: 'Normas de direcciones y organismos sobre procedimientos y requisitos.' },
  { id: 'ley', nombre: 'Ley', plural: 'Leyes', color: 'bg-navy', desc: 'Leyes nacionales y provinciales que se aplican en el Municipio.' },
  { id: 'decreto-ley', nombre: 'Decreto-Ley', plural: 'Decretos-Ley', color: 'bg-navy-dark', desc: 'Normas provinciales con fuerza de ley dictadas por el Poder Ejecutivo.' },
];

export const ESTADOS = {
  vigente: { nombre: 'Vigente', clase: 'bg-green/15 text-green-dark' },
  modificada: { nombre: 'Modificada', clase: 'bg-mark text-[#7A5B00]' },
  derogada: { nombre: 'Derogada', clase: 'bg-[#F6D5D5] text-[#9B2C2C]' },
  historica: { nombre: 'Histórica', clase: 'bg-border text-muted' },
  'sin-verificar': { nombre: 'Vigencia sin verificar', clase: 'bg-white border border-border text-muted' },
};

/* Vigencia confirmada de cada norma. Las que no figuran acá se muestran como "Vigencia sin verificar":
   que una norma esté en el índice del Digesto no garantiza que siga vigente.
   - estado: 'vigente', 'modificada' o 'derogada'
   - por: ids de las normas que la modifican o derogan (se muestran como enlaces)
   - nota: aclaración opcional (qué artículos cambiaron, desde cuándo, etc.)
   Ejemplo:
     'ordenanza-1005-2008': { estado: 'modificada', por: ['ordenanza-2630-2024'], nota: 'Se modificó el art. 3°.' }, */
const VIGENCIA = {};

/* Datos de cada norma que no figuran en el índice del Digesto. Todos los campos son opcionales; lo que se cargue
   aparece en la página de la norma (y la fecha, también en los listados y en el orden de "Normas más recientes").
   - fecha: fecha de sanción (AAAA-MM-DD)
   - publicacion: { boletin: '783', fecha: 'AAAA-MM-DD' }  (el número enlaza al PDF del Boletín Oficial)
   - expediente, origen: texto
   - resumen: de qué trata, en una o dos oraciones
   - visto: texto; considerando: ['párrafo', ...]; articulos: ['texto del art. 1°', 'texto del art. 2°', ...]
   Ejemplo:
     'ordenanza-1005-2008': {
       fecha: '2008-05-14',
       publicacion: { boletin: '112', fecha: '2008-06-02' },
       expediente: '4132-1234/08',
       resumen: 'Crea el programa ... y fija sus objetivos.',
       articulos: ['Créase el programa ...', 'Comuníquese, publíquese ...'],
     }, */
const DETALLES = {};

export const TEMAS = [
  { id: 'tributaria', titulo: 'Tributaria y fiscal', icon: 'tasas' },
  { id: 'comercio', titulo: 'Comercio e industria', icon: 'comercio' },
  { id: 'transito', titulo: 'Tránsito y transporte', icon: 'transito' },
  { id: 'urbanismo', titulo: 'Obras y planeamiento urbano', icon: 'urbanismo' },
  { id: 'ambiente', titulo: 'Ambiente e higiene urbana', icon: 'ambiente' },
  { id: 'salud', titulo: 'Salud', icon: 'salud' },
  { id: 'social', titulo: 'Desarrollo social y familia', icon: 'familia' },
  { id: 'educacion', titulo: 'Educación, cultura y deporte', icon: 'educacion' },
  { id: 'seguridad', titulo: 'Seguridad y protección civil', icon: 'seguridad' },
  { id: 'participacion', titulo: 'Participación ciudadana', icon: 'participacion' },
  { id: 'institucional', titulo: 'Institucional y administración', icon: 'legales' },
  { id: 'mascotas', titulo: 'Tenencia responsable de animales', icon: 'mascotas' },
];

// Tema de las normas de cada volumen (una norma que aparece en varios toma el del primero)
const TEMA_POR_VOLUMEN = {
  1: 'institucional', 2: 'urbanismo', 3: 'institucional', 4: 'urbanismo', 5: 'participacion', 6: 'urbanismo',
  7: 'institucional', 8: 'transito', 9: 'tributaria', 10: 'institucional', 11: 'comercio', 12: 'comercio',
  13: 'salud', 14: 'ambiente', 15: 'urbanismo', 16: 'seguridad', 17: 'seguridad', 18: 'urbanismo',
  19: 'educacion', 20: 'institucional', 21: 'tributaria', 22: 'institucional', 23: 'seguridad', 24: 'comercio',
  25: 'institucional', 26: 'salud', 27: 'institucional', 28: 'institucional', 29: 'institucional',
  30: 'mascotas', 31: 'social',
};

// Volúmenes con normas de emergencia ya cumplidas (COVID-19): se muestran como históricas
const VOLUMENES_HISTORICOS = ['26'];

// "Ord. 1.028/08 Programa..." -> tipo, número, año y lo que sigue
const PATRON =
  /(decreto[- ]ley|ley(?: nacional| provincial)?|ordenanza(?: general| municipal| de gral\. sarmiento)?|ord\.(?: municipal)?|decreto(?: reglamentario| municipal| del hcd)?|resoluci[oó]n|disposici[oó]n(?: general)?)\s+(?:n[°º]\s*)?(\d[\d.]*)(?:\s*\/\s*(\d{2,4}))?/i;

// "actualizado por 6850/21 Juntas evaluadoras" -> "Juntas evaluadoras (actualizado por 6850/21)"
const ACLARACION =
  /^((?:actualizad[oa]|modificad[oa]|act\.)\s+(?:hasta|por)\s+(?:(?:el\s+)?(?:decreto|dec\.|ord\.|ordenanza|ley)\s*)?[\d.]+\/\d{2,4}|y su decreto reglamentario\s+[\d.]+\/\d{2,4})\s*(.*)$/i;

function tipoDe(palabra) {
  const p = palabra.toLowerCase();
  if (/^decreto[- ]ley/.test(p)) return 'decreto-ley';
  if (p.startsWith('ley')) return 'ley';
  if (p.startsWith('ord')) return 'ordenanza';
  if (p.startsWith('decreto')) return 'decreto';
  if (p.startsWith('resoluci')) return 'resolucion';
  return 'disposicion';
}

// "58" -> 1958, "21" -> 2021
function anioCompleto(a) {
  if (!a) return undefined;
  const n = Number(a);
  if (a.length === 4) return n;
  return n <= new Date().getFullYear() % 100 ? 2000 + n : 1900 + n;
}

// Leyes con punto de miles (Ley 24.449); el resto, tal cual sin ceros a la izquierda
function formatoNumero(tipo, digitos) {
  return tipo === 'ley' || tipo === 'decreto-ley' ? Number(digitos).toLocaleString('es-AR') : digitos;
}

function origenDe(tipo, palabra, numero, anio) {
  const p = palabra.toLowerCase();
  if (tipo === 'ley') {
    if (p.includes('nacional')) return 'Congreso de la Nación';
    if (p.includes('provincial')) return 'Legislatura de la Provincia de Buenos Aires';
    return Number(numero) >= 17000 ? 'Congreso de la Nación' : 'Legislatura de la Provincia de Buenos Aires';
  }
  if (tipo === 'decreto-ley') return 'Provincia de Buenos Aires';
  if (tipo === 'ordenanza') {
    if (p.includes('general')) return 'Provincia de Buenos Aires';
    if (p.includes('sarmiento') || (anio && anio < 1995)) return 'Municipalidad de General Sarmiento';
    return 'Honorable Concejo Deliberante';
  }
  if (tipo === 'decreto' && p.includes('hcd')) return 'Presidencia del Honorable Concejo Deliberante';
  return undefined;
}

const limpiar = (s) =>
  s
    .replace(/^[\s.,:;–-]+/, '')
    .replace(/[\s.,:;–-]+$/, '')
    .replace(/^\(([^)]*)\)$/, '$1')
    .replace(/^\([^)]*\)\s*/, '')
    .replace(/^(de la|del|de)\s+/i, '')
    .trim();

const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function tituloDe(texto, m, b) {
  let resto = limpiar(texto.slice(m.index + m[0].length));
  const aclaracion = resto.match(ACLARACION);
  if (aclaracion) resto = `${limpiar(aclaracion[2]) || b.nombre} (${aclaracion[1].toLowerCase()})`;
  if (resto) return mayuscula(resto);
  const antes = limpiar(texto.slice(0, m.index));
  if (antes) return mayuscula(antes);
  return /reglamentari/i.test(m[1]) ? `Decreto reglamentario — ${b.nombre}` : b.nombre;
}

// Convierte un renglón del índice en una norma (o null si el renglón no cita una norma con número)
function leerRenglon(texto, b) {
  const circuito = texto.match(/^Circuitos? ([\d a]+): ([^(]+)\(/);
  const m = texto.match(PATRON);
  if (!m) return null;
  // Si antes de la norma hay otro número ("7630/20 Modifica Decreto 6977/20"), el renglón habla de otra norma
  if (!circuito && /\d/.test(texto.slice(0, m.index))) return null;
  const tipo = tipoDe(m[1]);
  const digitos = m[2].replace(/\./g, '').replace(/^0+(?=\d)/, '');
  const anio = anioCompleto(m[3]);
  return {
    id: `${tipo}-${digitos}${anio ? `-${anio}` : ''}`,
    tipo,
    numero: formatoNumero(tipo, digitos),
    anio,
    origen: origenDe(tipo, m[1], digitos, anio),
    titulo: circuito ? undefined : tituloDe(texto, m, b),
    circuitos: circuito ? [{ numero: circuito[1].trim(), nombre: limpiar(circuito[2]) }] : [],
  };
}

// "Circuito administrativo 12: Habilitación de comercio" o, si el decreto aprueba varios,
// "Circuitos administrativos 26 y 27: Instalación de reductores de velocidad; Remoción de…"
function tituloCircuitos(circuitos) {
  const nums = circuitos.map((c) => c.numero);
  const lista = nums.length > 1 ? `${nums.slice(0, -1).join(', ')} y ${nums.at(-1)}` : nums[0];
  const plural = nums.length > 1 || /\D/.test(nums[0]);
  return `Circuito${plural ? 's administrativos' : ' administrativo'} ${lista}: ${circuitos.map((c) => c.nombre).join('; ')}`;
}

function armarNormas() {
  const porId = new Map();
  for (const b of BOLETINES) {
    const numVol = parseInt(b.vol, 10);
    for (const renglon of b.contenido) {
      const n = leerRenglon(renglon, b);
      if (!n) continue;
      const existente = porId.get(n.id);
      if (existente) {
        if (!existente.volumenes.includes(b)) existente.volumenes.push(b);
        existente.circuitos.push(...n.circuitos);
        existente.titulo ??= n.titulo;
        continue;
      }
      porId.set(n.id, {
        ...n,
        tema: TEMA_POR_VOLUMEN[numVol] ?? 'institucional',
        estado: VOLUMENES_HISTORICOS.includes(String(numVol)) ? 'historica' : 'sin-verificar',
        volumenes: [b],
      });
    }
  }
  const lista = [...porId.values()];
  for (const [id, v] of Object.entries(VIGENCIA)) {
    const n = porId.get(id);
    if (!n) {
      console.warn(`VIGENCIA: no existe la norma "${id}"`);
      continue;
    }
    Object.assign(n, { estado: v.estado, vigenciaPor: v.por ?? [], vigenciaNota: v.nota });
  }
  for (const [id, d] of Object.entries(DETALLES)) {
    const n = porId.get(id);
    if (!n) {
      console.warn(`DETALLES: no existe la norma "${id}"`);
      continue;
    }
    Object.assign(n, d);
    // Si el índice no traía el año, sale de la fecha de sanción
    if (!n.anio && d.fecha) n.anio = Number(d.fecha.slice(0, 4));
  }
  for (const n of lista) {
    // Si el decreto aparece con título propio y también en circuitos, se queda con su título
    if (!n.titulo) n.titulo = tituloCircuitos(n.circuitos);
    n.resumen ??= `Incluida en el Digesto Municipal: ${n.volumenes.map((v) => `Vol. ${v.vol} — ${v.nombre}`).join('; ')}.`;
    // Relacionadas: otras normas del mismo volumen
    n.relacionadas = lista
      .filter((o) => o !== n && o.volumenes.includes(n.volumenes[0]))
      .slice(0, 6)
      .map((o) => o.id);
  }
  return lista;
}

export const NORMAS = armarNormas();
