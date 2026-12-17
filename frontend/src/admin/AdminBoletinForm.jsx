import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from './api';

// Listas (contenido del volumen): un ítem por renglón.
const aLineas = (txt) => txt.split('\n').map((s) => s.trim()).filter(Boolean);
const aTexto = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');

export default function AdminBoletinForm({ esNuevo }) {
  const { clase, id } = useParams();
  const navegar = useNavigate();
  const esDigesto = clase === 'digesto';
  const [f, setF] = useState(
    esDigesto
      ? { vol: '', orden: 0, nombre: '', actualizado: '', tapa: '', pdf: '', descripcion: '', contenido: '' }
      : { id: '', tipo: 'Boletín', numero: '', periodo: '', anio: '', sin_pdf: false }
  );
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(!esNuevo);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (esNuevo) return;
    let vivo = true;
    api.verBoletin(clase, id)
      .then((b) => {
        if (!vivo) return;
        setF(esDigesto
          ? { ...b, actualizado: b.actualizado || '', descripcion: b.descripcion || '', contenido: aTexto(b.contenido) }
          : { ...b, anio: b.anio ?? '', sin_pdf: !!b.sin_pdf });
      })
      .catch((e) => setError(e.message))
      .finally(() => vivo && setCargando(false));
    return () => { vivo = false; };
  }, [esNuevo, clase, id, esDigesto]);

  const set = (campo) => (e) =>
    setF((p) => ({ ...p, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setGuardando(true);
    const datos = esDigesto
      ? {
          vol: String(f.vol).trim(), orden: Number(f.orden) || 0, nombre: f.nombre.trim(),
          actualizado: f.actualizado, tapa: f.tapa.trim(), pdf: f.pdf.trim(),
          descripcion: f.descripcion, contenido: aLineas(f.contenido),
        }
      : {
          id: String(f.id).trim(), tipo: f.tipo, numero: f.numero.trim(),
          periodo: f.periodo.trim(), anio: f.anio === '' ? null : Number(f.anio), sin_pdf: f.sin_pdf,
        };
    try {
      if (esNuevo) await api.crearBoletin(clase, datos);
      else await api.editarBoletin(clase, id, datos);
      navegar('/admin/boletines');
    } catch (err) {
      setError(err.message || 'No se pudo guardar.');
      setGuardando(false);
    }
  }

  if (cargando) return <p className="text-center text-muted py-16">Cargando…</p>;

  const campo = 'w-full border border-border rounded-md px-3 py-2 outline-none focus:border-navy';
  const etiqueta = 'block text-sm font-600 text-navy mb-1';
  const soloLectura = !esNuevo;

  return (
    <form onSubmit={enviar} className="max-w-3xl mx-auto my-8 px-6">
      <h1 className="text-2xl font-800 text-navy mb-6">
        {esNuevo ? 'Nuevo' : 'Editar'} {esDigesto ? 'volumen del Digesto' : 'Boletín Oficial'}
      </h1>

      {error && <p className="mb-5 text-sm bg-[#F6D5D5] text-[#9B2C2C] rounded-md px-3 py-2" role="alert">{error}</p>}

      {esDigesto ? (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={etiqueta} htmlFor="vol">Número de volumen</label>
              <input id="vol" className={`${campo} ${soloLectura ? 'bg-bg text-muted' : ''}`} value={f.vol}
                readOnly={soloLectura} onChange={set('vol')} />
            </div>
            <div>
              <label className={etiqueta} htmlFor="actualizado">Última actualización</label>
              <input id="actualizado" type="date" className={campo} value={f.actualizado} onChange={set('actualizado')} />
            </div>
          </div>
          <div className="mt-4">
            <label className={etiqueta} htmlFor="nombre">Nombre</label>
            <input id="nombre" className={campo} value={f.nombre} onChange={set('nombre')} required />
          </div>
          <div className="mt-4">
            <label className={etiqueta} htmlFor="descripcion">Descripción</label>
            <textarea id="descripcion" rows={2} className={campo} value={f.descripcion} onChange={set('descripcion')} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label className={etiqueta} htmlFor="pdf">PDF (dirección)</label>
              <input id="pdf" className={campo} value={f.pdf} onChange={set('pdf')} />
            </div>
            <div>
              <label className={etiqueta} htmlFor="tapa">Tapa (dirección de la imagen)</label>
              <input id="tapa" className={campo} value={f.tapa} onChange={set('tapa')} />
            </div>
          </div>
          <div className="mt-4">
            <label className={etiqueta} htmlFor="contenido">Contenido (índice del volumen)</label>
            <textarea id="contenido" rows={8} className={campo} value={f.contenido} onChange={set('contenido')} />
            <p className="text-xs text-muted mt-1">Un renglón por norma, como aparece en el índice (ej. «Ord. 1005/08 …»).</p>
          </div>
        </>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={etiqueta} htmlFor="id">Identificador</label>
              <input id="id" className={`${campo} ${soloLectura ? 'bg-bg text-muted' : ''}`} value={f.id}
                readOnly={soloLectura} onChange={set('id')} />
            </div>
            <div>
              <label className={etiqueta} htmlFor="tipo">Tipo</label>
              <select id="tipo" className={campo} value={f.tipo} onChange={set('tipo')}>
                <option>Boletín</option>
                <option>Suplemento</option>
                <option>Digesto</option>
              </select>
            </div>
            <div>
              <label className={etiqueta} htmlFor="numero">Número</label>
              <input id="numero" className={campo} value={f.numero} onChange={set('numero')} />
            </div>
            <div>
              <label className={etiqueta} htmlFor="anio">Año</label>
              <input id="anio" className={campo} inputMode="numeric" value={f.anio} onChange={set('anio')} />
            </div>
            <div>
              <label className={etiqueta} htmlFor="periodo">Período</label>
              <input id="periodo" className={campo} value={f.periodo} onChange={set('periodo')}
                placeholder="Ej.: Noviembre 3, Volumen 10" />
            </div>
          </div>
          <label className="flex items-center gap-2 mt-4 text-sm text-navy">
            <input type="checkbox" checked={f.sin_pdf} onChange={set('sin_pdf')} />
            No tiene PDF publicado
          </label>
        </>
      )}

      <div className="flex gap-3 mt-7">
        <button type="submit" disabled={guardando}
          className="bg-navy text-white font-600 rounded-md px-5 py-2.5 hover:bg-navy-dark disabled:opacity-60">
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" onClick={() => navegar('/admin/boletines')}
          className="border border-border rounded-md px-5 py-2.5 text-navy hover:bg-bg">
          Cancelar
        </button>
      </div>
    </form>
  );
}
