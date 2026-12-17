import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, NavLink } from 'react-router-dom';
import { api, setCsrf } from './api';
import AdminLogin from './AdminLogin';
import AdminLista from './AdminLista';
import AdminForm from './AdminForm';
import AdminBoletines from './AdminBoletines';
import AdminBoletinForm from './AdminBoletinForm';

/* Panel de administración (/admin). Pide inicio de sesión; una vez dentro, lista las normas
   y permite crear, editar y borrar. Se descarga aparte (lazy) para no cargar el sitio público. */
export default function Admin() {
  const [usuario, setUsuario] = useState(null);
  const [listo, setListo] = useState(false);

  // Al cargar, pregunta si ya hay una sesión abierta.
  useEffect(() => {
    let vivo = true;
    api.sesion()
      .then((r) => { if (!vivo) return; if (r.usuario) { setUsuario(r.usuario); setCsrf(r.csrf); } })
      .catch(() => {})
      .finally(() => vivo && setListo(true));
    return () => { vivo = false; };
  }, []);

  const entrar = useCallback(async (u, c) => {
    const r = await api.login(u, c);
    setCsrf(r.csrf);
    setUsuario(r.usuario);
  }, []);

  const salir = useCallback(async () => {
    try { await api.logout(); } catch { /* ignorar */ }
    setCsrf('');
    setUsuario(null);
  }, []);

  if (!listo) return <p className="text-center text-muted py-20">Cargando…</p>;
  if (!usuario) return <AdminLogin onEntrar={entrar} />;

  return (
    <div>
      <div className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/admin" className="font-700 no-underline text-white">Panel de Legislación</Link>
            <nav className="flex items-center gap-4 text-sm">
              <NavLink to="/admin" end
                className={({ isActive }) => `no-underline ${isActive ? 'text-white font-600 underline' : 'text-white/80 hover:text-white'}`}>
                Normas
              </NavLink>
              <NavLink to="/admin/boletines"
                className={({ isActive }) => `no-underline ${isActive ? 'text-white font-600 underline' : 'text-white/80 hover:text-white'}`}>
                Boletines
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="opacity-90">{usuario.nombre || usuario.usuario}</span>
            <button onClick={salir} className="underline hover:no-underline">Salir</button>
          </div>
        </div>
      </div>

      <Routes>
        <Route index element={<AdminLista usuario={usuario} />} />
        <Route path="nueva" element={<AdminForm esNueva />} />
        <Route path="editar/:id" element={<AdminForm esNueva={false} />} />
        <Route path="boletines" element={<AdminBoletines usuario={usuario} />} />
        <Route path="boletines/:clase/nuevo" element={<AdminBoletinForm esNuevo />} />
        <Route path="boletines/:clase/editar/:id" element={<AdminBoletinForm esNuevo={false} />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
}
