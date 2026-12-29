import api from './api';

/**
 * Obtiene el listado de categorías desde la API.
 * @returns {Promise<Array<{ id: number, nombre: string }>>}
 */
export const getCategorias = async () => {
  const response = await api.get('/categorias');
  return response.data;
};

/**
 * Crea una nueva categoría (solo Admin).
 * @param {{ nombre: string }} categoria
 * @returns {Promise<{ id: number, nombre: string }>}
 */
export const crearCategoria = async (categoria) => {
  const response = await api.post('/categorias', categoria);
  return response.data;
};

/**
 * Actualiza el nombre de una categoría existente (solo Admin).
 * @param {number} id
 * @param {{ nombre: string }} categoria
 * @returns {Promise<{ id: number, nombre: string }>}
 */
export const actualizarCategoria = async (id, categoria) => {
  const response = await api.put(`/categorias/${id}`, categoria);
  return response.data;
};

/**
 * Elimina una categoría (solo Admin). Puede responder 409 si tiene postres asociados.
 * @param {number} id
 * @returns {Promise<void>}
 */
export const eliminarCategoria = async (id) => {
  await api.delete(`/categorias/${id}`);
};
