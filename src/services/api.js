import axios from 'axios';

// 1. Inyección limpia de la URL de entorno
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5246/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // Evita cuelgues indefinidos de red
});

// 2. Interceptor de Request: inyecta el token automáticamente si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 3. Interceptor de Response: manejo centralizado de respuestas y errores HTTP
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Manejo de expiración de sesión (JWT inválido/expirado)
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        // Opcional: redirigir a login si no estamos ya allí
        // window.location.href = '/login';
      }
      const mensaje = error.response.data?.message || error.response.statusText;
      return Promise.reject(new Error(mensaje));
    }
    return Promise.reject(new Error('Error de conexión con el servidor.'));
  }
);

export default api;