/* Cliente del panel: habla con la API PHP del backend.
   La dirección de la API se puede fijar con VITE_API_URL (archivo .env); si no, se asume que el backend
   está en la carpeta "backend/" al lado del sitio (ej. /apps/legislacion/backend/api/). */
const BASE = (import.meta.env.VITE_API_URL || `${import.meta.env.BASE_URL}backend/api`).replace(/\/+$/, '');

// Token anti-CSRF que devuelve el login; se manda en cada pedido que cambia datos.
let csrf = '';
export const setCsrf = (t) => { csrf = t || ''; };

async function pedir(ruta, { method = 'GET', body } = {}) {
  const opciones = {
    method,
    credentials: 'include', // manda la cookie de sesión
    headers: {},
  };
  if (body !== undefined) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(body);
  }
  if (method !== 'GET') {
    opciones.headers['X-CSRF-Token'] = csrf;
  }

  let res;
  try {
    res = await fetch(`${BASE}${ruta}`, opciones);
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }

  let datos = null;
  try { datos = await res.json(); } catch { /* respuesta sin cuerpo */ }

  if (!res.ok) {
    const e = new Error(datos?.error || `Error ${res.status}.`);
    e.status = res.status;
    throw e;
  }
  return datos;
}

export const api = {
  sesion: () => pedir('/sesion.php'),
  login: (usuario, clave) => pedir('/login.php', { method: 'POST', body: { usuario, clave } }),
  logout: () => pedir('/logout.php', { method: 'POST' }),
  listarNormas: (filtros = {}) => {
    const q = new URLSearchParams(Object.entries(filtros).filter(([, v]) => v)).toString();
    return pedir(`/normas.php${q ? `?${q}` : ''}`);
  },
  verNorma: (id) => pedir(`/normas.php?id=${encodeURIComponent(id)}`),
  crearNorma: (datos) => pedir('/normas.php', { method: 'POST', body: datos }),
  editarNorma: (id, datos) => pedir(`/normas.php?id=${encodeURIComponent(id)}`, { method: 'PUT', body: datos }),
  borrarNorma: (id) => pedir(`/normas.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Boletines: clase = 'digesto' (volúmenes) u 'oficial' (Boletines Oficiales)
  listarBoletines: (clase, q = '') => pedir(`/boletines.php?clase=${clase}${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  verBoletin: (clase, id) => pedir(`/boletines.php?clase=${clase}&id=${encodeURIComponent(id)}`),
  crearBoletin: (clase, datos) => pedir(`/boletines.php?clase=${clase}`, { method: 'POST', body: datos }),
  editarBoletin: (clase, id, datos) => pedir(`/boletines.php?clase=${clase}&id=${encodeURIComponent(id)}`, { method: 'PUT', body: datos }),
  borrarBoletin: (clase, id) => pedir(`/boletines.php?clase=${clase}&id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
