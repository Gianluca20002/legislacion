import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api';

// Listado de boletines con dos pestañas: volúmenes del Digesto y Boletines Oficiales.
export default function AdminBoletines({ usuario }) {
  const [clase, setClase] = useState('digesto');
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const navegar = useNavigate();

  useEffect(() => {
    let vivo = true;
    const t = setTimeout(async () => {
      setCargando(true);
      setError('');
      try {
        const r = await api.listarBoletines(clase, q);
        if (vivo) setItems(r.boletines || []);
      } catch (e) {
        if (vivo) setError(e.message);
      } finally {
        if (vivo) setCargando(false);
      }
    }, 250);
    return () => { vivo = false; clearTimeout(t); };
  }, [clase, q]);

  async function borrar(b) {
    const clave = clase === 'digesto' ? b.vol : b.id;
    const nombre = clase === 'digesto' ? `Vol. ${b.vol} — ${b.nombre}` : `${b.tipo} ${b.numero} (${b.anio})`;
    if (!window.confirm(`¿Borrar "${nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      await api.borrarBoletin(clase, clave);
      setItems((prev) => prev.filter((x) => (clase === 'digesto' ? x.vol : x.id) !== clave));
    } catch (e) {
      alert(e.message);
    }
  }

  const esAdmin = usuario?.rol === 'admin';
  const campo = 'border border-border rounded-md px-3 py-2 outline-none focus:border-navy';
  const pestania = (c) =>
    `px-4 py-2 rounded-full text-sm font-600 cursor-pointer ${clase === c ? 'bg-navy text-white' : 'bg-bg text-navy hover:bg-blue-light'}`;

  return (
    <div className="max-w-5xl mx-auto my-8 px-6">
      <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
        <h1 className="text-2xl font-800 text-navy">Boletines</h1>
        <Link
          to={`/admin/boletines/${clase}/nuevo`}
          className="bg-green text-white font-600 rounded-md px-4 py-2.5 hover:bg-green-dark no-underline"
        >
          + Nuevo {clase === 'digesto' ? 'volumen' : 'boletín'}
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        <button type="button" className={pestania('digesto')} onClick={() => { setClase('digesto'); setQ(''); }}>
          Volúmenes del Digesto
        </button>
        <button type="button" className={pestania('oficial')} onClick={() => { setClase('oficial'); setQ(''); }}>
          Boletines Oficiales
        </button>
      </div>

      <input
        className={`${campo} w-full mb-4`}
        placeholder={clase === 'digesto' ? 'Buscar por nombre o número de volumen…' : 'Buscar por número, período o año…'}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {error && <p className="text-sm bg-[#F6D5D5] text-[#9B2C2C] rounded-md px-3 py-2 mb-4" role="alert">{error}</p>}

      {cargando ? (
        <p className="text-center text-muted py-12">Cargando…</p>
      ) : items.length === 0 ? (
        <p className="text-center text-muted py-12">No hay boletines que coincidan.</p>
      ) : (
        <div className="overflow-x-auto border border-border rounded-xl bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted border-b border-border">
                {clase === 'digesto' ? (
                  <>
                    <th className="py-2.5 px-3 font-600">Vol.</th>
                    <th className="py-2.5 px-3 font-600">Nombre</th>
                    <th className="py-2.5 px-3 font-600">Actualizado</th>
                  </>
                ) : (
                  <>
                    <th className="py-2.5 px-3 font-600">Tipo</th>
                    <th className="py-2.5 px-3 font-600">Número</th>
                    <th className="py-2.5 px-3 font-600">Período</th>
                    <th className="py-2.5 px-3 font-600">Año</th>
                  </>
                )}
                <th className="py-2.5 px-3 font-600 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => {
                const clave = clase === 'digesto' ? b.vol : b.id;
                return (
                  <tr key={clave} className="border-b border-border last:border-0 hover:bg-bg/60">
                    {clase === 'digesto' ? (
                      <>
                        <td className="py-2.5 px-3 whitespace-nowrap">{b.vol}</td>
                        <td className="py-2.5 px-3">{b.nombre}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{b.actualizado || '—'}</td>
                      </>
                    ) : (
                      <>
                        <td className="py-2.5 px-3 whitespace-nowrap">{b.tipo}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{b.numero || '—'}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{b.periodo}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{b.anio ?? '—'}</td>
                      </>
                    )}
                    <td className="py-2.5 px-3 whitespace-nowrap text-right">
                      <button
                        onClick={() => navegar(`/admin/boletines/${clase}/editar/${encodeURIComponent(clave)}`)}
                        className="text-navy font-600 hover:underline"
                      >
                        Editar
                      </button>
                      {esAdmin && (
                        <button onClick={() => borrar(b)} className="ml-4 text-[#9B2C2C] font-600 hover:underline">
                          Borrar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted mt-3">{items.length} {clase === 'digesto' ? 'volumen(es)' : 'boletín(es)'}.</p>
    </div>
  );
}
