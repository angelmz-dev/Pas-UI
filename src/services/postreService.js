import api from './api';

/**
 * Obtiene el catálogo público de postres activos.
 * @returns {Promise<Array>}
 */
export const getPostres = async () => {
  const response = await api.get('/postres');
  return response.data;
};

/**
 * Obtiene todos los postres (activos e inactivos) para el panel administrativo.
 * @returns {Promise<Array>}
 */
export const getPostresAdmin = async () => {
  const response = await api.get('/postres/admin');
  return response.data;
};

/**
 * Crea un nuevo postre (solo Admin).
 * @param {object} postre
 * @returns {Promise<object>}
 */
export const crearPostre = async (postre) => {
  const response = await api.post('/postres', postre);
  return response.data;
};

/**
 * Actualiza un postre existente (solo Admin).
 * @param {number} id
 * @param {object} postre
 * @returns {Promise<object>}
 */
export const actualizarPostre = async (id, postre) => {
  const response = await api.put(`/postres/${id}`, postre);
  return response.data;
};

/**
 * Activa o desactiva un postre (solo Admin).
 * @param {number} id
 * @param {boolean} activo
 * @returns {Promise<object>}
 */
export const cambiarEstadoPostre = async (id, activo) => {
  const response = await api.patch(`/postres/${id}/estado`, { activo });
  return response.data;
};

/**
 * Elimina un postre (solo Admin). Puede responder 409 si tiene historial de ventas.
 * @param {number} id
 * @returns {Promise<void>}
 */
export const eliminarPostre = async (id) => {
  await api.delete(`/postres/${id}`);
};
