import { useState } from 'react';
import { loginUsuario, registrarUsuario } from '../services/authService';

function Login({ onLogin, onVolverCatalogo }) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', esError: false });
  const [cargando, setCargando] = useState(false);

  const handleRegistro = async (e) => {
    e.preventDefault();
    if (!correo || !contrasena) {
      return setMensaje({ texto: '⚠️ Por favor, llena todos los campos.', esError: true });
    }

    setCargando(true);
    setMensaje({ texto: '', esError: false });

    try {
      const data = await registrarUsuario({ correo, contrasena });
      setMensaje({
        texto: data?.mensaje || '¡Registro exitoso! Ahora inicia sesión.',
        esError: false,
      });
    } catch (error) {
      setMensaje({
        texto: error.message || 'Error al registrar el usuario.',
        esError: true,
      });
    } finally {
      setCargando(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!correo || !contrasena) {
      return setMensaje({ texto: '⚠️ Ingresa tu correo y contraseña para entrar.', esError: true });
    }

    setCargando(true);
    setMensaje({ texto: '', esError: false });

    try {
      const data = await loginUsuario({ correo, contrasena });
      if (data && data.token) {
        onLogin({
          token: data.token,
          correo: data.correo || correo,
          rol: data.rol || '',
          mensaje: data.mensaje || '',
        });
      } else {
        setMensaje({ texto: data?.mensaje || 'Credenciales inválidas.', esError: true });
      }
    } catch (error) {
      setMensaje({
        texto: error.message || 'Error de conexión con el servidor.',
        esError: true,
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-900 via-amber-700 to-black overflow-hidden relative px-4 py-8">
      {/* Decoraciones de fondo */}
      <div className="absolute w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl top-10 left-10 pointer-events-none"></div>
      <div className="absolute w-72 h-72 bg-orange-400/20 rounded-full blur-3xl bottom-10 right-10 pointer-events-none"></div>

      {/* Tarjeta flotante */}
      <div className="relative w-full max-w-md p-8 rounded-3xl backdrop-blur-lg bg-white/10 border border-white/20 shadow-2xl">
        {onVolverCatalogo && (
          <button
            type="button"
            onClick={onVolverCatalogo}
            disabled={cargando}
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-amber-200 hover:text-white disabled:opacity-50 transition cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Volver al catálogo</span>
          </button>
        )}

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🍰</div>
          <h1 className="text-3xl font-bold text-white tracking-wide">Delicias de Any</h1>
          <p className="text-gray-300 mt-2 text-sm">Inicia sesión para completar tus pedidos</p>
        </div>

        <form className="space-y-5" onSubmit={handleLogin}>
          {/* Correo */}
          <div>
            <label className="block text-gray-200 mb-2 text-sm font-medium">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="correo@ejemplo.com"
              required
              disabled={cargando}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-3xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition disabled:opacity-50"
            />
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-gray-200 mb-2 text-sm font-medium">
              Contraseña
            </label>
            <input
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="********"
              required
              disabled={cargando}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-3xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition disabled:opacity-50"
            />
          </div>

          {/* Botón Login */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full py-3 rounded-3xl font-semibold text-black bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 transition shadow-lg cursor-pointer"
          >
            {cargando ? 'Procesando...' : 'Iniciar Sesión'}
          </button>

          {/* Botón Registro */}
          <button
            type="button"
            onClick={handleRegistro}
            disabled={cargando}
            className="w-full py-3 rounded-3xl font-semibold border border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black disabled:opacity-50 transition cursor-pointer"
          >
            Registrarse
          </button>
        </form>

        {mensaje.texto && (
          <p className={`text-center mt-5 text-sm font-medium ${mensaje.esError ? 'text-red-300' : 'text-green-300'}`}>
            {mensaje.texto}
          </p>
        )}
      </div>
    </div>
  );
}

export default Login;
