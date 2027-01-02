export const ESTADOS_PEDIDO = {
  Pendiente: {
    valor: 'Pendiente',
    etiqueta: 'Pendiente',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  Confirmado: {
    valor: 'Confirmado',
    etiqueta: 'Confirmado',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  EnProduccion: {
    valor: 'EnProduccion',
    etiqueta: 'En producción',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  Listo: {
    valor: 'Listo',
    etiqueta: 'Listo',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-500',
  },
  Entregado: {
    valor: 'Entregado',
    etiqueta: 'Entregado',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  Cancelado: {
    valor: 'Cancelado',
    etiqueta: 'Cancelado',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
};

export const LISTA_ESTADOS_PEDIDO = Object.values(ESTADOS_PEDIDO);

export const TRANSICIONES_ESTADO = {
  Pendiente: ['Confirmado', 'Cancelado'],
  Confirmado: ['EnProduccion', 'Cancelado'],
  EnProduccion: ['Listo', 'Cancelado'],
  Listo: ['Entregado', 'Cancelado'],
  Entregado: [],
  Cancelado: [],
};

export const CANALES_ORIGEN = {
  Web: {
    valor: 'Web',
    etiqueta: 'Web',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  WhatsApp: {
    valor: 'WhatsApp',
    etiqueta: 'WhatsApp',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  Instagram: {
    valor: 'Instagram',
    etiqueta: 'Instagram',
    badgeClass: 'bg-pink-50 text-pink-800 border-pink-200',
  },
  Local: {
    valor: 'Local',
    etiqueta: 'Local',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export const LISTA_CANALES_ORIGEN = Object.values(CANALES_ORIGEN);

export const obtenerInfoEstado = (estado) =>
  ESTADOS_PEDIDO[estado] || {
    valor: estado || 'Desconocido',
    etiqueta: estado || 'Desconocido',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

export const obtenerInfoCanal = (canal) =>
  CANALES_ORIGEN[canal] || {
    valor: canal || 'Web',
    etiqueta: canal || 'Web',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };

export const obtenerTransicionesValidas = (estado) =>
  TRANSICIONES_ESTADO[estado] || [];

const formatoMonedaMXN = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
});

export const formatearMoneda = (monto) => {
  const numero = Number(monto);
  return formatoMonedaMXN.format(Number.isFinite(numero) ? numero : 0);
};

const formatoFechaHoraMX = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatearFechaHora = (valorFecha) => {
  if (!valorFecha) return '—';
  const fecha = new Date(valorFecha);
  if (Number.isNaN(fecha.getTime())) return String(valorFecha);
  return formatoFechaHoraMX.format(fecha);
};

const pad2 = (numero) => String(numero).padStart(2, '0');

/**
 * Devuelve la fecha y hora local actual en formato YYYY-MM-DDTHH:mm
 * para el atributo min de <input type="datetime-local"> (sin toISOString).
 * @param {Date} [fechaBase]
 * @returns {string}
 */
export const obtenerMinDateTimeLocalAhora = (fechaBase = new Date()) => {
  const anio = fechaBase.getFullYear();
  const mes = pad2(fechaBase.getMonth() + 1);
  const dia = pad2(fechaBase.getDate());
  const horas = pad2(fechaBase.getHours());
  const minutos = pad2(fechaBase.getMinutes());
  return `${anio}-${mes}-${dia}T${horas}:${minutos}`;
};

/**
 * Devuelve hoy a las 00:00 en hora local (YYYY-MM-DDT00:00)
 * para el atributo min de <input type="datetime-local"> en alta manual Admin.
 * @param {Date} [fechaBase]
 * @returns {string}
 */
export const obtenerMinDateTimeLocalHoyInicio = (fechaBase = new Date()) => {
  const anio = fechaBase.getFullYear();
  const mes = pad2(fechaBase.getMonth() + 1);
  const dia = pad2(fechaBase.getDate());
  return `${anio}-${mes}-${dia}T00:00`;
};

/**
 * Convierte el valor de <input type="datetime-local"> (YYYY-MM-DDTHH:mm)
 * a formato local YYYY-MM-DDTHH:mm:00 sin desplazarlo a UTC.
 * @param {string} valorDateTimeLocal
 * @returns {string}
 */
export const normalizarFechaLocalParaApi = (valorDateTimeLocal) => {
  const limpio = String(valorDateTimeLocal || '').trim();
  if (!limpio) return '';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(limpio)) {
    return `${limpio}:00`;
  }
  return limpio;
};

/**
 * Normaliza un string opcional: devuelve texto recortado o null si está vacío/en blanco.
 * @param {string | null | undefined} valor
 * @returns {string | null}
 */
export const limpiarTextoOpcional = (valor) => {
  if (typeof valor !== 'string') return null;
  const trimmed = valor.trim();
  return trimmed ? trimmed : null;
};
