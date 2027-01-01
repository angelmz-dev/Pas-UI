import { useState, useEffect, useCallback } from 'react';
import { crearPedidoCliente } from '../services/pedidoService';
import {
  formatearFechaHora,
  formatearMoneda,
  obtenerInfoEstado,
  obtenerMinDateTimeLocalAhora,
} from '../utils/pedidos';
import { obtenerUrlWhatsAppPedido } from '../utils/whatsapp';

function Carrito({
  carrito,
  estaAutenticado,
  onIrLogin,
  onVerMisPedidos,
  onIncrementar,
  onDecrementar,
  onActualizarNota,
  onQuitar,
  onVaciar,
  onClose,
}) {
  const [procesandoPedido, setProcesandoPedido] = useState(false);
  const [errorPedido, setErrorPedido] = useState('');
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

  // Campos del checkout de pedido
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [nombreCliente, setNombreCliente] = useState('');
  const [telefonoCliente, setTelefonoCliente] = useState('');
  const [notasGenerales, setNotasGenerales] = useState('');

  const [minFechaEntrega] = useState(() => obtenerMinDateTimeLocalAhora());

  const totalCarrito = carrito.reduce(
    (total, item) => total + Number(item.precio) * item.cantidad,
    0
  );
  const totalArticulos = carrito.reduce((total, item) => total + item.cantidad, 0);

  const limpiarFeedback = useCallback(() => {
    setErrorPedido('');
    setPedidoConfirmado(null);
  }, []);

  const handleClose = useCallback(() => {
    if (procesandoPedido) return;
    limpiarFeedback();
    onClose();
  }, [procesandoPedido, limpiarFeedback, onClose]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  const handleIncrementar = (id) => {
    if (procesandoPedido) return;
    limpiarFeedback();
    onIncrementar(id);
  };

  const handleDecrementar = (id) => {
    if (procesandoPedido) return;
    limpiarFeedback();
    onDecrementar(id);
  };

  const handleQuitar = (id) => {
    if (procesandoPedido) return;
    limpiarFeedback();
    onQuitar(id);
  };

  const handleActualizarNota = (id, nota) => {
    if (procesandoPedido) return;
    if (errorPedido) setErrorPedido('');
    onActualizarNota(id, nota);
  };

  const handleIrALoginParaPedir = () => {
    if (procesandoPedido) return;
    limpiarFeedback();
    onIrLogin();
  };

  const handleConfirmarPedido = async (e) => {
    if (e) e.preventDefault();
    if (procesandoPedido || carrito.length === 0 || !estaAutenticado) return;

    if (!fechaEntrega.trim()) {
      setErrorPedido('Selecciona la fecha y hora de entrega para continuar.');
      return;
    }

    const minimoActual = obtenerMinDateTimeLocalAhora();
    if (fechaEntrega < minimoActual) {
      setErrorPedido('La fecha y hora de entrega debe ser igual o posterior al momento actual.');
      return;
    }

    try {
      setProcesandoPedido(true);
      setErrorPedido('');
      setPedidoConfirmado(null);

      const resultado = await crearPedidoCliente({
        fechaEntrega,
        nombreCliente,
        telefonoCliente,
        notas: notasGenerales,
        items: carrito.map((item) => ({
          idPostre: Number(item.id),
          cantidad: Number(item.cantidad),
          notasPersonalizacion: item.notasPersonalizacion,
        })),
      });

      setPedidoConfirmado(resultado);
      setFechaEntrega('');
      setNombreCliente('');
      setTelefonoCliente('');
      setNotasGenerales('');
      onVaciar();
    } catch (error) {
      setErrorPedido(error.message || 'No se pudo registrar tu pedido. Intenta nuevamente.');
    } finally {
      setProcesandoPedido(false);
    }
  };

  const estadoConfirmado = pedidoConfirmado
    ? obtenerInfoEstado(pedidoConfirmado.estado || 'Pendiente')
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de pedido"
    >
      <aside
        className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-800">Tu Pedido</h2>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
              {totalArticulos}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={procesandoPedido}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorPedido && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <p className="font-semibold mb-0.5">No se pudo crear el pedido</p>
              <p>{errorPedido}</p>
            </div>
          )}

          {pedidoConfirmado ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-900">
                  ¡Pedido registrado con éxito!
                </h3>
                <p className="text-xs text-emerald-800/80 mt-1">
                  Hemos agendado tu solicitud. Puedes seguir su estado desde Mis Pedidos.
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 border border-emerald-100 text-sm space-y-2 text-left">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Pedido:</span>
                  <span className="font-bold text-slate-900">#{pedidoConfirmado.id}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Estado:</span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${estadoConfirmado.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${estadoConfirmado.dotClass}`} />
                    {estadoConfirmado.etiqueta}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <span>Entrega:</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {formatearFechaHora(pedidoConfirmado.fechaEntrega)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600 pt-1 border-t border-slate-100">
                  <span>Total:</span>
                  <span className="font-black text-amber-600">
                    {formatearMoneda(pedidoConfirmado.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {onVerMisPedidos && (
                  <button
                    type="button"
                    onClick={onVerMisPedidos}
                    className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-amber-600 hover:bg-amber-700 transition cursor-pointer"
                  >
                    Ver Mis Pedidos
                  </button>
                )}

                <a
                  href={obtenerUrlWhatsAppPedido(pedidoConfirmado)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-emerald-800 bg-white border border-emerald-300 hover:bg-emerald-100/70 transition flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.461 3.49 1.337 5.012L2 22l5.098-1.336a9.97 9.97 0 004.933 1.298h.004c5.526 0 10.023-4.496 10.023-10.023C22.058 6.496 17.562 2 12.031 2zm5.835 14.185c-.248.698-1.44 1.334-1.998 1.416-.513.076-1.161.108-1.874-.118-.434-.138-.99-.322-1.703-.63-2.996-1.293-4.952-4.316-5.102-4.515-.149-.199-1.219-1.622-1.219-3.095s.771-2.196 1.045-2.495c.274-.299.597-.374.796-.374.199 0 .398.002.573.01.184.009.431-.07.674.514.249.597.846 2.069.921 2.219.075.149.124.324.025.523-.1.199-.149.324-.299.498-.149.174-.314.389-.448.523-.149.149-.304.311-.131.61.174.299.774 1.276 1.662 2.067 1.142 1.018 2.104 1.334 2.403 1.483.299.149.473.124.647-.075.174-.199.747-.871.946-1.17.199-.299.398-.249.672-.149.274.1 1.742.821 2.041.971.299.149.498.224.573.349.075.125.075.722-.173 1.42z" />
                  </svg>
                  <span>Confirmar anticipo por WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2 rounded-xl font-medium text-xs text-slate-600 hover:text-slate-900 transition cursor-pointer"
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          ) : carrito.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="text-5xl mb-3 select-none">🛒</div>
              <p className="text-slate-700 font-semibold mb-1">Tu carrito está vacío</p>
              <p className="text-slate-500 text-sm">
                Agrega tus postres favoritos desde el catálogo para agendar tu pedido.
              </p>
            </div>
          ) : (
            <>
              {/* Productos seleccionados */}
              <div className="space-y-3">
                {carrito.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-slate-800 font-semibold text-sm">{item.nombre}</p>
                          {item.esPersonalizable && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              Personalizable
                            </span>
                          )}
                        </div>
                        <p className="text-slate-500 text-xs mt-0.5">
                          {formatearMoneda(item.precio)} c/u
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuitar(item.id)}
                        disabled={procesandoPedido}
                        className="text-slate-400 hover:text-rose-600 disabled:opacity-40 disabled:cursor-not-allowed transition p-1 cursor-pointer"
                        title="Quitar producto"
                        aria-label={`Quitar ${item.nombre}`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => handleDecrementar(item.id)}
                          disabled={procesandoPedido}
                          className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition cursor-pointer"
                          aria-label={`Disminuir cantidad de ${item.nombre}`}
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-slate-800">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleIncrementar(item.id)}
                          disabled={procesandoPedido}
                          className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition cursor-pointer"
                          aria-label={`Aumentar cantidad de ${item.nombre}`}
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-bold text-slate-800">
                        {formatearMoneda(Number(item.precio) * item.cantidad)}
                      </span>
                    </div>

                    {/* Nota de personalización por producto */}
                    <div>
                      <label
                        htmlFor={`nota-item-${item.id}`}
                        className={`block text-[11px] font-semibold mb-1 ${
                          item.esPersonalizable ? 'text-amber-800' : 'text-slate-500'
                        }`}
                      >
                        {item.esPersonalizable
                          ? 'Personalización / Dedicatoria (opcional)'
                          : 'Nota para este producto (opcional)'}
                      </label>
                      <input
                        id={`nota-item-${item.id}`}
                        type="text"
                        value={item.notasPersonalizacion || ''}
                        onChange={(e) => handleActualizarNota(item.id, e.target.value)}
                        disabled={procesandoPedido}
                        placeholder={
                          item.esPersonalizable
                            ? 'Ej. Dedicatoria "Feliz cumpleaños", relleno de fresa...'
                            : 'Ej. Sin nuez, mensaje breve...'
                        }
                        className={`w-full px-3 py-1.5 text-xs bg-white rounded-lg border focus:outline-none focus:border-amber-500 transition disabled:opacity-60 ${
                          item.esPersonalizable ? 'border-amber-300' : 'border-slate-200'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Formulario de datos del pedido (solo visible al usuario autenticado) */}
              {estaAutenticado && (
                <form
                  id="checkout-pedido-form"
                  onSubmit={handleConfirmarPedido}
                  className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3.5"
                >
                  <h3 className="text-sm font-bold text-slate-800">Datos de entrega</h3>

                  <div>
                    <label
                      htmlFor="carrito-fecha-entrega"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Fecha y hora de entrega *
                    </label>
                    <input
                      id="carrito-fecha-entrega"
                      type="datetime-local"
                      value={fechaEntrega}
                      min={minFechaEntrega}
                      onChange={(e) => setFechaEntrega(e.target.value)}
                      disabled={procesandoPedido}
                      required
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="carrito-nombre-cliente"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Nombre (opcional)
                      </label>
                      <input
                        id="carrito-nombre-cliente"
                        type="text"
                        value={nombreCliente}
                        onChange={(e) => setNombreCliente(e.target.value)}
                        disabled={procesandoPedido}
                        placeholder="Quien recoge/recibe"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="carrito-telefono-cliente"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Teléfono (opcional)
                      </label>
                      <input
                        id="carrito-telefono-cliente"
                        type="tel"
                        value={telefonoCliente}
                        onChange={(e) => setTelefonoCliente(e.target.value)}
                        disabled={procesandoPedido}
                        placeholder="10 dígitos"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="carrito-notas-generales"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Notas generales del pedido (opcional)
                    </label>
                    <textarea
                      id="carrito-notas-generales"
                      rows="2"
                      value={notasGenerales}
                      onChange={(e) => setNotasGenerales(e.target.value)}
                      disabled={procesandoPedido}
                      placeholder="Ej. Pasaré a recogerlo a las 4 pm, alergias, etc."
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60 resize-none"
                    />
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {/* Pie de confirmación */}
        {carrito.length > 0 && !pedidoConfirmado && (
          <div className="p-6 border-t border-slate-200 bg-slate-50/80 space-y-4 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total estimado</span>
              <span className="text-2xl font-black text-slate-900">
                {formatearMoneda(totalCarrito)}
              </span>
            </div>

            {estaAutenticado ? (
              <button
                type="submit"
                form="checkout-pedido-form"
                disabled={procesandoPedido || carrito.length === 0}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {procesandoPedido ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Registrando pedido...</span>
                  </>
                ) : (
                  <span>Confirmar Pedido</span>
                )}
              </button>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  Inicia sesión para agendar tu pedido. Conservaremos tus productos y notas de personalización al regresar.
                </div>
                <button
                  type="button"
                  onClick={handleIrALoginParaPedir}
                  className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer"
                >
                  Iniciar sesión para pedir
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

export default Carrito;
