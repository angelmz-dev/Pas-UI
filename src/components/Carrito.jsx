import { useState, useEffect, useCallback } from 'react';
import { pagarVenta } from '../services/ventaService';

function Carrito({
  carrito,
  estaAutenticado,
  onIrLogin,
  onIncrementar,
  onDecrementar,
  onQuitar,
  onVaciar,
  onClose,
}) {
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [errorPago, setErrorPago] = useState('');
  const [confirmacionPago, setConfirmacionPago] = useState(null);

  const totalCarrito = carrito.reduce(
    (total, item) => total + Number(item.precio) * item.cantidad,
    0
  );
  const totalArticulos = carrito.reduce((total, item) => total + item.cantidad, 0);

  const limpiarFeedback = useCallback(() => {
    setErrorPago('');
    setConfirmacionPago(null);
  }, []);

  const handleClose = useCallback(() => {
    if (procesandoPago) return;
    limpiarFeedback();
    onClose();
  }, [procesandoPago, limpiarFeedback, onClose]);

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
    if (procesandoPago) return;
    limpiarFeedback();
    onIncrementar(id);
  };

  const handleDecrementar = (id) => {
    if (procesandoPago) return;
    limpiarFeedback();
    onDecrementar(id);
  };

  const handleQuitar = (id) => {
    if (procesandoPago) return;
    limpiarFeedback();
    onQuitar(id);
  };

  const handleIrALoginParaPagar = () => {
    if (procesandoPago) return;
    limpiarFeedback();
    onIrLogin();
  };

  const handlePagar = async () => {
    if (procesandoPago || carrito.length === 0 || !estaAutenticado) return;

    try {
      setProcesandoPago(true);
      setErrorPago('');
      setConfirmacionPago(null);

      const resultado = await pagarVenta(
        carrito.map((item) => ({
          idPostre: item.id,
          cantidad: item.cantidad,
        }))
      );

      setConfirmacionPago({
        idTicket: resultado?.idTicket,
        totalCobrado: resultado?.totalCobrado ?? totalCarrito,
        mensaje: resultado?.mensaje || '¡Tu pedido ha sido confirmado!',
      });
      onVaciar();
    } catch (error) {
      setErrorPago(error.message || 'No se pudo procesar el pago. Intenta nuevamente.');
    } finally {
      setProcesandoPago(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <aside
        className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-800">Tu Carrito</h2>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
              {totalArticulos}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={procesandoPago}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorPago && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <p className="font-semibold mb-0.5">Error al procesar el pago</p>
              <p>{errorPago}</p>
            </div>
          )}

          {confirmacionPago ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-emerald-900">
                {confirmacionPago.mensaje}
              </h3>
              <div className="bg-white rounded-xl p-4 border border-emerald-100 text-sm space-y-1.5">
                {confirmacionPago.idTicket !== undefined && confirmacionPago.idTicket !== null && (
                  <div className="flex justify-between text-slate-600">
                    <span>Ticket:</span>
                    <span className="font-bold text-slate-900">#{confirmacionPago.idTicket}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Total cobrado:</span>
                  <span className="font-bold text-amber-600">
                    ${Number(confirmacionPago.totalCobrado).toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-amber-600 hover:bg-amber-700 transition cursor-pointer"
              >
                Seguir comprando
              </button>
            </div>
          ) : carrito.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="text-5xl mb-3 select-none">🛒</div>
              <p className="text-slate-700 font-semibold mb-1">Tu carrito está vacío</p>
              <p className="text-slate-500 text-sm">
                Agrega tus postres favoritos desde el catálogo para comenzar tu pedido.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {carrito.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-slate-800 font-semibold text-sm">{item.nombre}</p>
                      <p className="text-slate-500 text-xs mt-0.5">
                        ${Number(item.precio).toFixed(2)} c/u
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuitar(item.id)}
                      disabled={procesandoPago}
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
                        disabled={procesandoPago}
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
                        disabled={procesandoPago}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition cursor-pointer"
                        aria-label={`Aumentar cantidad de ${item.nombre}`}
                      >
                        +
                      </button>
                    </div>

                    <span className="text-sm font-bold text-slate-800">
                      ${(Number(item.precio) * item.cantidad).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pie de pago */}
        {carrito.length > 0 && !confirmacionPago && (
          <div className="p-6 border-t border-slate-200 bg-slate-50/70 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total a pagar</span>
              <span className="text-2xl font-black text-slate-900">
                ${totalCarrito.toFixed(2)}
              </span>
            </div>

            {estaAutenticado ? (
              <button
                type="button"
                onClick={handlePagar}
                disabled={procesandoPago || carrito.length === 0}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {procesandoPago ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Procesando pago...</span>
                  </>
                ) : (
                  <span>Pagar Ahora</span>
                )}
              </button>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  Inicia sesión para completar tu compra. Conservaremos todos los productos de tu carrito al regresar.
                </div>
                <button
                  type="button"
                  onClick={handleIrALoginParaPagar}
                  className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer"
                >
                  Iniciar sesión para pagar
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
