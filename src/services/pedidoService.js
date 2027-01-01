import api from './api';
import {
  limpiarTextoOpcional,
  normalizarFechaLocalParaApi,
} from '../utils/pedidos';

const normalizarItems = (items = []) =>
  items.map((item) => ({
    idPostre: Number(item.idPostre ?? item.id),
    cantidad: Number(item.cantidad),
    notasPersonalizacion: limpiarTextoOpcional(item.notasPersonalizacion),
  }));

/**
 * Crea un pedido como cliente autenticado.
 * @param {object} pedido
 * @returns {Promise<object>} PedidoResponseDTO
 */
export const crearPedidoCliente = async (pedido) => {
  const payload = {
    fechaEntrega: normalizarFechaLocalParaApi(pedido.fechaEntrega),
    nombreCliente: limpiarTextoOpcional(pedido.nombreCliente),
    telefonoCliente: limpiarTextoOpcional(pedido.telefonoCliente),
    notas: limpiarTextoOpcional(pedido.notas),
    items: normalizarItems(pedido.items),
  };
  const response = await api.post('/pedidos', payload);
  return response.data;
};

/**
 * Obtiene el historial de pedidos del cliente autenticado.
 * @returns {Promise<Array>} PedidoResponseDTO[]
 */
export const getMisPedidos = async () => {
  const response = await api.get('/pedidos/mios');
  return response.data;
};

/**
 * Cancela un pedido propio (solo permitido si está en estado Pendiente).
 * @param {number} id
 * @returns {Promise<object>} PedidoResponseDTO
 */
export const cancelarMiPedido = async (id) => {
  const response = await api.patch(`/pedidos/${id}/cancelar`);
  return response.data;
};

/**
 * Obtiene la agenda de pedidos para Admin enviando solo los query params con valor no vacío.
 * @param {{ estado?: string, canal?: string, desde?: string, hasta?: string }} [filtros]
 * @returns {Promise<Array>} PedidoResponseDTO[]
 */
export const getPedidosAdmin = async (filtros = {}) => {
  const params = {};
  ['estado', 'canal', 'desde', 'hasta'].forEach((clave) => {
    const valor = filtros[clave];
    if (typeof valor === 'string' && valor.trim()) {
      params[clave] = valor.trim();
    }
  });

  const response = await api.get('/pedidos/admin', { params });
  return response.data;
};

/**
 * Crea un pedido manual omnicanal como Admin.
 * @param {object} pedido
 * @returns {Promise<object>} PedidoResponseDTO
 */
export const crearPedidoAdmin = async (pedido) => {
  const anticipoNormalizado =
    pedido.anticipo === '' || pedido.anticipo === null || pedido.anticipo === undefined
      ? 0
      : Number(pedido.anticipo);

  const payload = {
    nombreCliente: String(pedido.nombreCliente || '').trim(),
    telefonoCliente: limpiarTextoOpcional(pedido.telefonoCliente),
    canalOrigen: pedido.canalOrigen,
    fechaEntrega: normalizarFechaLocalParaApi(pedido.fechaEntrega),
    anticipo: anticipoNormalizado,
    notas: limpiarTextoOpcional(pedido.notas),
    items: normalizarItems(pedido.items),
  };
  const response = await api.post('/pedidos/admin', payload);
  return response.data;
};

/**
 * Cambia el estado de un pedido según la máquina de estados (solo Admin).
 * @param {number} id
 * @param {string} estado
 * @returns {Promise<object>} PedidoResponseDTO
 */
export const cambiarEstadoPedido = async (id, estado) => {
  const response = await api.patch(`/pedidos/${id}/estado`, { estado });
  return response.data;
};

/**
 * Registra o actualiza el anticipo acumulado de un pedido (solo Admin).
 * @param {number} id
 * @param {number|string} anticipo
 * @returns {Promise<object>} PedidoResponseDTO
 */
export const registrarAnticipoPedido = async (id, anticipo) => {
  const monto = anticipo === '' || anticipo === null || anticipo === undefined ? 0 : Number(anticipo);
  const response = await api.patch(`/pedidos/${id}/anticipo`, { anticipo: monto });
  return response.data;
};
