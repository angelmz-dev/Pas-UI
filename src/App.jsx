import { useState, useEffect, useCallback } from 'react';
import Login from './components/Login';
import Menu from './components/Menu';
import { AUTH_UNAUTHORIZED_EVENT, limpiarSesionAlmacenada } from './services/api';

function App() {
  // 1. MEMORIA INICIAL: Recupera la sesión guardada si existe
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [correo, setCorreo] = useState(() => localStorage.getItem('correo') || '');
  const [rol, setRol] = useState(() => localStorage.getItem('rol') || '');

  // 2. FUNCIÓN DE ACCESO: Sincroniza token, correo y rol en estado y localStorage
  const handleLogin = ({ token: nuevoToken, correo: correoUsuario = '', rol: rolUsuario = '' }) => {
    setToken(nuevoToken);
    setCorreo(correoUsuario);
    setRol(rolUsuario);
    localStorage.setItem('token', nuevoToken);
    localStorage.setItem('correo', correoUsuario);
    localStorage.setItem('rol', rolUsuario);
  };

  // 3. FUNCIÓN DE SALIDA: Limpia estado y almacenamiento
  const handleLogout = useCallback(() => {
    setToken('');
    setCorreo('');
    setRol('');
    limpiarSesionAlmacenada();
  }, []);

  // 4. ESCUCHA GLOBAL DE EXPIRACIÓN DE SESIÓN (401 en endpoints protegidos)
  useEffect(() => {
    const manejarSesionExpirada = () => {
      handleLogout();
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, manejarSesionExpirada);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, manejarSesionExpirada);
    };
  }, [handleLogout]);

  return (
    <div>
      {!token ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Menu usuario={{ correo, rol }} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
