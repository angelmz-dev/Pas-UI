import axios from 'axios';

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';

const extraerMensajeError = (data, statusText) => {
  if (typeof data === 'string' && data.trim()) {
    return data.trim();
  }

  if (data && typeof data === 'object') {
    const mensajeDirecto =
      data.mensaje ||
      data.message ||
      data.Message ||
      data.error ||
      data.Error ||
      data.detail ||
      data.detalle;

    if (typeof mensajeDirecto === 'string' && mensajeDirecto.trim()) {
      return mensajeDirecto.trim();
    }

    if (data.errors && typeof data.errors === 'object') {
      const mensajesValidacion = Object.values(data.errors)
        .flat()
        .filter((msg) => typeof msg === 'string' && msg.trim());

      if (mensajesValidacion.length > 0) {
        return mensajesValidacion.join(' ');
      }
    }

    if (typeof data.title === 'string' && data.title.trim()) {
      return data.title.trim();
    }
  }

  return statusText || 'Ocurrió un error al procesar la solicitud.';
};

export const limpiarSesionAlmacenada = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('rol');
  localStorage.removeItem('correo');
};

// 1. Inyección limpia de la URL de entorno
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7061/api',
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
      const { status, data, statusText } = error.response;
      const requestUrl = (error.config?.url || '').toLowerCase();
      const esAuthPublico =
        requestUrl.includes('/usuarios/login') ||
        requestUrl.includes('/usuarios/registrar');
      const tieneSesionActiva = Boolean(localStorage.getItem('token'));

      // Manejo de expiración de sesión solo fuera de login/registro y con sesión activa
      if (status === 401 && !esAuthPublico && tieneSesionActiva) {
        limpiarSesionAlmacenada();
        window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
      }

      const mensaje = extraerMensajeError(data, statusText);
      const apiError = new Error(mensaje);
      apiError.status = status;
      return Promise.reject(apiError);
    }

    return Promise.reject(new Error('Error de conexión con el servidor.'));
  }
);

export default api;
