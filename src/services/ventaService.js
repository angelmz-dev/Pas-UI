import api from './api';

/**
 * Registra el pago de una venta con los productos del carrito.
 * @param {Array<{ idPostre: number, cantidad: number }>} items
 * @returns {Promise<{ mensaje: string, totalCobrado: number, idTicket: number }>}
 */
export const pagarVenta = async (items) => {
  const payload = items.map((item) => ({
    idPostre: item.idPostre ?? item.id,
    cantidad: item.cantidad,
  }));
  const response = await api.post('/ventas/pagar', payload);
  return response.data;
};
