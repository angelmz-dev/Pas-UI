// src/components/Login.jsx
import { useState } from 'react';

function Login({ onLogin, setToken }) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleRegistro = async (e) => {
    e.preventDefault();
    if (!correo || !contrasena) {
      return setMensaje("⚠️ Por favor, llena todos los campos.");
    }
    try {
      const respuesta = await fetch('https://localhost:7061/api/usuarios/registrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, contrasena })
      });

      if (respuesta.ok) {
        setMensaje("¡Registro exitoso! Ahora inicia sesión.");
      } else {
        const errorText = await respuesta.text();
        setMensaje(errorText);
      }
    } catch (error) {
      setMensaje("Error de conexión.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!correo || !contrasena) {
      return setMensaje("⚠️ Ingresa tu correo y contraseña para entrar.");
    }
    try {
      const respuesta = await fetch('https://localhost:7061/api/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, contrasena })
      });

      if (respuesta.ok) {
       const data = await respuesta.json();
       onLogin(data.token);
      } else {
        setMensaje("Contraseña o correo incorrectos");
      }
    } catch (error) {
      console.error("Error del Catch", error);
      setMensaje("Error de conexión.");
    }
  };
  return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-900 via-amber-800 to-black overflow-hidden">

    {/* Decoraciones de fondo */}
    <div className="absolute w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl top-10 left-10"></div>
    <div className="absolute w-72 h-72 bg-orange-400/20 rounded-full blur-3xl bottom-10 right-10"></div>

    {/* Tarjeta flotante */}
    <div className="
      relative
      w-full
      max-w-md
      p-8
      rounded-3xl
      backdrop-blur-lg
      bg-white/10
      border border-white/20
      shadow-2xl
    ">

      {/* Logo */}
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">
          🍰
        </div>

        <h1 className="text-3xl font-bold text-white">
          DeliciasAny
        </h1>

        <p className="text-gray-300 mt-2">
          Bienvenido nuevamente
        </p>
      </div>

      <form className="space-y-5">

        {/* Correo */}
        <div>
          <label className="block text-gray-200 mb-2">
            Correo Electrónico
          </label>

          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="correo@ejemplo.com"
            required
            className="
              w-full
              px-4
              py-3
              bg-white/10
              border border-white/20
              rounded-xl
              text-white
              placeholder-gray-400
              focus:outline-none
              focus:ring-2
              focus:ring-yellow-400
            "
          />
        </div>

        {/* Contraseña */}
        <div>
          <label className="block text-gray-200 mb-2">
            Contraseña
          </label>

          <input
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="********"
            required
            className="
              w-full
              px-4
              py-3
              bg-white/10
              border border-white/20
              rounded-xl
              text-white
              placeholder-gray-400
              focus:outline-none
              focus:ring-2
              focus:ring-yellow-400
            "
          />
        </div>

        {/* Botón Login */}
        <button
          onClick={handleLogin}
          className="
            w-full
            py-3
            rounded-xl
            font-semibold
            text-black
            bg-yellow-400
            hover:bg-yellow-300
            transition
            shadow-lg
          "
        >
          Iniciar Sesión
        </button>

        {/* Botón Registro */}
        <button
          onClick={handleRegistro}
          className="
            w-full
            py-3
            rounded-xl
            font-semibold
            border
            border-yellow-400
            text-yellow-400
            hover:bg-yellow-400
            hover:text-black
            transition
          "
        >
          Registrarse
        </button>

      </form>

      {mensaje && (
        <p className="text-center text-red-300 mt-5">
          {mensaje}
        </p>
      )}

    </div>

  </div>
);
}

export default Login;