import api from './api';

/**
 * Obtiene el listado de categorías desde la API.
 * @returns {Promise<Array<{ id: number, nombre: string }>>}
 */
export const getCategorias = async () => {
  const response = await api.get('/categorias');
  return response.data;
};
