import { useState } from 'react';

// Pantalla de inicio de sesión del panel.
export default function AdminLogin({ onEntrar }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await onEntrar(usuario, clave);
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto my-16 px-6">
      <h1 className="text-2xl font-800 text-navy text-center mb-1">Panel de Legislación</h1>
      <p className="text-center text-muted text-sm mb-7">Ingresá con tu usuario para administrar las normas.</p>

      <form onSubmit={enviar} className="bg-white border border-border rounded-xl p-6 shadow-sm">
        {error && (
          <p className="mb-4 text-sm bg-[#F6D5D5] text-[#9B2C2C] rounded-md px-3 py-2" role="alert">
            {error}
          </p>
        )}
        <label className="block text-sm font-600 text-navy mb-1" htmlFor="usuario">Usuario</label>
        <input
          id="usuario"
          className="w-full border border-border rounded-md px-3 py-2 mb-4 outline-none focus:border-navy"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="username"
          autoFocus
        />
        <label className="block text-sm font-600 text-navy mb-1" htmlFor="clave">Contraseña</label>
        <input
          id="clave"
          type="password"
          className="w-full border border-border rounded-md px-3 py-2 mb-6 outline-none focus:border-navy"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          autoComplete="current-password"
        />
        <button
          type="submit"
          disabled={cargando}
          className="w-full bg-navy text-white font-600 rounded-md py-2.5 hover:bg-navy-dark disabled:opacity-60"
        >
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
