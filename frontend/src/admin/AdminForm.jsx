import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TIPOS, ESTADOS, TEMAS } from '../data/normas';
import { api } from './api';

const ESTADO_IDS = Object.keys(ESTADOS);

// Listas (considerando, artículos): un ítem por renglón, separados por una línea en blanco.
const aLineas = (txt) => txt.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
const aTexto = (arr) => (Array.isArray(arr) ? arr.join('\n\n') : '');

const vacio = {
  id: '', tipo: 'ordenanza', numero: '', anio: '', titulo: '', fecha: '', estado: 'sin-verificar',
  tema: '', resumen: '', visto: '', considerando: '', articulos: '', expediente: '', origen: '',
  pubBoletin: '', pubFecha: '', por: '', nota: '',
};

// Arma el id sugerido a partir del tipo y el número (ordenanza 1005/08 -> ordenanza-1005-2008).
function sugerirId(tipo, numero) {
  const m = String(numero).match(/(\d+)\s*\/\s*(\d+)/);
  if (!m) return '';
  let [, nro, anio] = m;
  if (anio.length === 2) anio = (Number(anio) > 50 ? '19' : '20') + anio;
  return `${tipo}-${nro}-${anio}`;
}

export default function AdminForm({ esNueva }) {
  const { id } = useParams();
  const navegar = useNavigate();
  const [f, setF] = useState(vacio);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(!esNueva);
  const [guardando, setGuardando] = useState(false);
  const [idEditado, setIdEditado] = useState(false);

  // Al editar, trae la norma existente.
  useEffect(() => {
    if (esNueva) return;
    let vivo = true;
    api.verNorma(id)
      .then((n) => {
        if (!vivo) return;
        setF({
          ...vacio, ...n,
          anio: n.anio ?? '', fecha: n.fecha ?? '', resumen: n.resumen ?? '', visto: n.visto ?? '',
          nota: n.nota ?? '',
          considerando: aTexto(n.considerando), articulos: aTexto(n.articulos),
          por: Array.isArray(n.por) ? n.por.join(', ') : '',
          pubBoletin: n.publicacion?.boletin ?? '', pubFecha: n.publicacion?.fecha ?? '',
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => vivo && setCargando(false));
    return () => { vivo = false; };
  }, [esNueva, id]);

  const set = (campo) => (e) => setF((prev) => ({ ...prev, [campo]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setGuardando(true);
    const datos = {
      id: f.id.trim(), tipo: f.tipo, numero: f.numero.trim(),
      anio: f.anio === '' ? null : Number(f.anio),
      titulo: f.titulo.trim(), fecha: f.fecha, estado: f.estado, tema: f.tema.trim(),
      resumen: f.resumen, visto: f.visto,
      considerando: aLineas(f.considerando), articulos: aLineas(f.articulos),
      expediente: f.expediente.trim(), origen: f.origen.trim(),
      publicacion: f.pubBoletin || f.pubFecha ? { boletin: f.pubBoletin.trim(), fecha: f.pubFecha } : null,
      por: f.por.split(',').map((s) => s.trim()).filter(Boolean),
      nota: f.nota,
    };
    try {
      if (esNueva) await api.crearNorma(datos);
      else await api.editarNorma(id, datos);
      navegar('/admin');
    } catch (err) {
      setError(err.message || 'No se pudo guardar.');
      setGuardando(false);
    }
  }

  if (cargando) return <p className="text-center text-muted py-16">Cargando…</p>;

  const campo = 'w-full border border-border rounded-md px-3 py-2 outline-none focus:border-navy';
  const etiqueta = 'block text-sm font-600 text-navy mb-1';

  return (
    <form onSubmit={enviar} className="max-w-3xl mx-auto my-8 px-6">
      <h1 className="text-2xl font-800 text-navy mb-6">{esNueva ? 'Nueva norma' : 'Editar norma'}</h1>

      {error && (
        <p className="mb-5 text-sm bg-[#F6D5D5] text-[#9B2C2C] rounded-md px-3 py-2" role="alert">{error}</p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={etiqueta} htmlFor="tipo">Tipo</label>
          <select id="tipo" className={campo} value={f.tipo}
            onChange={(e) => {
              const tipo = e.target.value;
              setF((p) => ({ ...p, tipo, id: esNueva && !idEditado ? (sugerirId(tipo, p.numero) || p.id) : p.id }));
            }}>
            {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className={etiqueta} htmlFor="numero">Número (ej. 1005/08)</label>
          <input id="numero" className={campo} value={f.numero}
            onChange={(e) => {
              const numero = e.target.value;
              setF((p) => ({ ...p, numero, id: esNueva && !idEditado ? (sugerirId(p.tipo, numero) || p.id) : p.id }));
            }} />
        </div>
        <div>
          <label className={etiqueta} htmlFor="anio">Año</label>
          <input id="anio" className={campo} inputMode="numeric" value={f.anio} onChange={set('anio')} />
        </div>
        <div>
          <label className={etiqueta} htmlFor="fecha">Fecha de sanción</label>
          <input id="fecha" type="date" className={campo} value={f.fecha} onChange={set('fecha')} />
        </div>
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="titulo">Título</label>
        <input id="titulo" className={campo} value={f.titulo} onChange={set('titulo')} required />
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="id">Identificador (en la dirección web)</label>
        <input id="id" className={`${campo} font-mono text-sm ${esNueva ? '' : 'bg-bg text-muted'}`}
          value={f.id} readOnly={!esNueva}
          onChange={(e) => { setIdEditado(true); setF((p) => ({ ...p, id: e.target.value })); }} />
        <p className="text-xs text-muted mt-1">
          {esNueva ? 'Se sugiere solo. Solo minúsculas, números y guiones.' : 'No se puede cambiar al editar.'}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <div>
          <label className={etiqueta} htmlFor="estado">Estado de vigencia</label>
          <select id="estado" className={campo} value={f.estado} onChange={set('estado')}>
            {ESTADO_IDS.map((id) => <option key={id} value={id}>{ESTADOS[id].nombre}</option>)}
          </select>
        </div>
        <div>
          <label className={etiqueta} htmlFor="tema">Tema</label>
          <select id="tema" className={campo} value={f.tema} onChange={set('tema')}>
            <option value="">— Sin tema —</option>
            {TEMAS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="resumen">Resumen (una o dos oraciones)</label>
        <textarea id="resumen" rows={2} className={campo} value={f.resumen} onChange={set('resumen')} />
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="visto">Visto</label>
        <textarea id="visto" rows={2} className={campo} value={f.visto} onChange={set('visto')} />
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="considerando">Considerandos</label>
        <textarea id="considerando" rows={4} className={campo} value={f.considerando} onChange={set('considerando')} />
        <p className="text-xs text-muted mt-1">Un considerando por bloque, separados por una línea en blanco.</p>
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="articulos">Articulado</label>
        <textarea id="articulos" rows={6} className={campo} value={f.articulos} onChange={set('articulos')} />
        <p className="text-xs text-muted mt-1">Un artículo por bloque, separados por una línea en blanco.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <div>
          <label className={etiqueta} htmlFor="expediente">Expediente</label>
          <input id="expediente" className={campo} value={f.expediente} onChange={set('expediente')} />
        </div>
        <div>
          <label className={etiqueta} htmlFor="origen">Origen</label>
          <input id="origen" className={campo} value={f.origen} onChange={set('origen')} />
        </div>
        <div>
          <label className={etiqueta} htmlFor="pubBoletin">Boletín de publicación (número)</label>
          <input id="pubBoletin" className={campo} value={f.pubBoletin} onChange={set('pubBoletin')} />
        </div>
        <div>
          <label className={etiqueta} htmlFor="pubFecha">Fecha de publicación</label>
          <input id="pubFecha" type="date" className={campo} value={f.pubFecha} onChange={set('pubFecha')} />
        </div>
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="por">Modificada/derogada por (ids separados por coma)</label>
        <input id="por" className={`${campo} font-mono text-sm`} value={f.por} onChange={set('por')}
          placeholder="ordenanza-2630-2024, decreto-..." />
      </div>

      <div className="mt-4">
        <label className={etiqueta} htmlFor="nota">Nota</label>
        <textarea id="nota" rows={2} className={campo} value={f.nota} onChange={set('nota')} />
      </div>

      <div className="flex gap-3 mt-7">
        <button type="submit" disabled={guardando}
          className="bg-navy text-white font-600 rounded-md px-5 py-2.5 hover:bg-navy-dark disabled:opacity-60">
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" onClick={() => navegar('/admin')}
          className="border border-border rounded-md px-5 py-2.5 text-navy hover:bg-bg">
          Cancelar
        </button>
      </div>
    </form>
  );
}
