import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TIPOS, ESTADOS } from '../data/normas';
import { api } from './api';

const nombreTipo = (id) => TIPOS.find((t) => t.id === id)?.nombre || id;

// Listado de normas con buscador y filtro por tipo, y acciones de editar/borrar.
export default function AdminLista({ usuario }) {
  const [normas, setNormas] = useState([]);
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  async function cargar(filtros) {
    setCargando(true);
    setError('');
    try {
      const r = await api.listarNormas(filtros);
      setNormas(r.normas || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Busca al tipear (con una pequeña espera) y al cambiar el filtro de tipo.
  useEffect(() => {
    const t = setTimeout(() => cargar({ q, tipo }), 250);
    return () => clearTimeout(t);
  }, [q, tipo]);

  async function borrar(n) {
    if (!window.confirm(`¿Borrar la norma "${n.titulo}"? Esta acción no se puede deshacer.`)) return;
    try {
      await api.borrarNorma(n.id);
      setNormas((prev) => prev.filter((x) => x.id !== n.id));
    } catch (e) {
      alert(e.message);
    }
  }

  const esAdmin = usuario?.rol === 'admin';
  const campo = 'border border-border rounded-md px-3 py-2 outline-none focus:border-navy';

  return (
    <div className="max-w-5xl mx-auto my-8 px-6">
      <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
        <h1 className="text-2xl font-800 text-navy">Normas</h1>
        <Link to="/admin/nueva" className="bg-green text-white font-600 rounded-md px-4 py-2.5 hover:bg-green-dark no-underline">
          + Nueva norma
        </Link>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input className={`${campo} flex-1 min-w-[200px]`} placeholder="Buscar por título, número o resumen…"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={campo} value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
      </div>

      {error && <p className="text-sm bg-[#F6D5D5] text-[#9B2C2C] rounded-md px-3 py-2 mb-4" role="alert">{error}</p>}

      {cargando ? (
        <p className="text-center text-muted py-12">Cargando…</p>
      ) : normas.length === 0 ? (
        <p className="text-center text-muted py-12">No hay normas que coincidan.</p>
      ) : (
        <div className="overflow-x-auto border border-border rounded-xl bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted border-b border-border">
                <th className="py-2.5 px-3 font-600">Tipo</th>
                <th className="py-2.5 px-3 font-600">Número</th>
                <th className="py-2.5 px-3 font-600">Título</th>
                <th className="py-2.5 px-3 font-600">Estado</th>
                <th className="py-2.5 px-3 font-600 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {normas.map((n) => (
                <tr key={n.id} className="border-b border-border last:border-0 hover:bg-bg/60">
                  <td className="py-2.5 px-3 whitespace-nowrap">{nombreTipo(n.tipo)}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{n.numero}</td>
                  <td className="py-2.5 px-3">{n.titulo}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{ESTADOS[n.estado]?.nombre || n.estado}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-right">
                    <Link to={`/admin/editar/${encodeURIComponent(n.id)}`} className="text-navy font-600 hover:underline">
                      Editar
                    </Link>
                    {esAdmin && (
                      <button onClick={() => borrar(n)} className="ml-4 text-[#9B2C2C] font-600 hover:underline">
                        Borrar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted mt-3">{normas.length} norma(s).</p>
    </div>
  );
}
