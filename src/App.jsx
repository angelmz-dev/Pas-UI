import { useState } from 'react';
import Login from './components/Login';
import Menu from './components/Menu';

function App() {
  // 1. MEMORIA INICIAL: Buscamos si ya había una sesión guardada
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [rol, setRol] = useState(localStorage.getItem('rol') || '');

  // 2. FUNCIÓN DE ACCESO: Guarda el token y el rol
  const handleLogin = (nuevoToken, rolUsuario) => {
    setToken(nuevoToken);
    setRol(rolUsuario);
    localStorage.setItem('token', nuevoToken);
    localStorage.setItem('rol', rolUsuario); // 👈 Guardamos el rol para que no se borre al recargar
  };

  // 3. FUNCIÓN DE SALIDA: Limpia todo
  const handleLogout = () => {
    setToken('');
    setRol('');
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
  };

  return (
    <div>
      {!token ? (
        // Si no hay token, mostramos el Login
        <Login onLogin={handleLogin} />
      ) : (
        // Si hay token, mostramos el Menú y le pasamos el rol
        <Menu token={token} rol={rol} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;