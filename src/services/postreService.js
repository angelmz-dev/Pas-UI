import api from './api';

/**
 * @returns {Promise<Array>}
 */

export const getPostres = async () => {
  const response = await api.get('/postres');
  return response.data;
};