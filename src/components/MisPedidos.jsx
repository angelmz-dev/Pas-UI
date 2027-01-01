import { useState, useEffect } from 'react';
import { getMisPedidos, cancelarMiPedido } from '../services/pedidoService';
import {
  formatearFechaHora,
  formatearMoneda,
  obtenerInfoCanal,
  obtenerInfoEstado,
} from '../utils/pedidos';
import { obtenerUrlWhatsAppPedido } from '../utils/whatsapp';

export default function MisPedidos({
  usuario,
  esAdmin,
  onVolverCatalogo,
  onIrAdmin,
  onLogout,
}) {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [recargaKey, setRecargaKey] = useState(0);

  const [confirmandoCancelarId, setConfirmandoCancelarId] = useState(null);
  const [cancelandoId, setCancelandoId] = useState(null);
  const [alerta, setAlerta] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    let activo = true;

    const cargarPedidos = async () => {
      try {
        const data = await getMisPedidos();
        if (!activo) return;
        setPedidos(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!activo) return;
        setErrorCarga(err.message || 'No se pudieron cargar tus pedidos.');
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarPedidos();

    return () => {
      activo = false;
    };
  }, [recargaKey]);

  const reintentarCarga = () => {
    setCargando(true);
    setErrorCarga('');
    setRecargaKey((prev) => prev + 1);
  };

  const handleCancelarPedido = async (pedidoId) => {
    if (cancelandoId) return;

    try {
      setCancelandoId(pedidoId);
      setAlerta({ tipo: '', texto: '' });
      const actualizado = await cancelarMiPedido(pedidoId);
      setPedidos((prev) =>
        prev.map((item) => (item.id === pedidoId ? { ...item, ...actualizado } : item))
      );
      setConfirmandoCancelarId(null);
      setAlerta({
        tipo: 'exito',
        texto: `El pedido #${pedidoId} fue cancelado correctamente.`,
      });
    } catch (err) {
      setConfirmandoCancelarId(null);
      setAlerta({
        tipo: 'error',
        texto: err.message || 'No se pudo cancelar el pedido.',
      });
    } finally {
      setCancelandoId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xl sm:text-2xl font-black bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent truncate">
              Delicias de Any
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {usuario?.correo && (
              <span className="text-sm font-medium text-slate-600 hidden md:inline">
                {usuario.correo}
              </span>
            )}

            <button
              type="button"
              onClick={onVolverCatalogo}
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
              <span>Volver al catálogo</span>
            </button>

            {esAdmin && (
              <button
                type="button"
                onClick={onIrAdmin}
                className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-amber-100 text-amber-800 hover:bg-amber-200 transition cursor-pointer"
              >
                Panel Admin
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="text-xs sm:text-sm font-medium text-slate-500 hover:text-rose-600 transition cursor-pointer"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Mis Pedidos</h1>
            <p className="text-sm text-slate-500 mt-1">
              Consulta el estado, las entregas programadas y los anticipos de tus pedidos.
            </p>
          </div>
          {!cargando && !errorCarga && pedidos.length > 0 && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600 self-start sm:self-auto">
              {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
            </span>
          )}
        </div>

        {/* Alerta de acciones */}
        {alerta.texto && (
          <div
            className={`p-4 rounded-xl border text-sm flex items-start justify-between gap-3 ${
              alerta.tipo === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <p>{alerta.texto}</p>
            <button
              type="button"
              onClick={() => setAlerta({ tipo: '', texto: '' })}
              className="text-xs font-semibold opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Estado de Carga */}
        {cargando && (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between">
                  <div className="h-5 bg-slate-200 rounded w-32" />
                  <div className="h-5 bg-slate-200 rounded-full w-24" />
                </div>
                <div className="h-16 bg-slate-100 rounded-xl" />
                <div className="h-10 bg-slate-100 rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {/* Estado de Error */}
        {errorCarga && !cargando && (
          <div className="max-w-md mx-auto my-12 p-6 bg-white border border-rose-200 rounded-2xl shadow-xs text-center">
            <h2 className="text-base font-bold text-slate-800 mb-1">No se pudieron cargar tus pedidos</h2>
            <p className="text-sm text-slate-500 mb-4">{errorCarga}</p>
            <button
              type="button"
              onClick={reintentarCarga}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Estado Vacío */}
        {!cargando && !errorCarga && pedidos.length === 0 && (
          <div className="max-w-md mx-auto my-12 p-8 bg-white border border-slate-200 rounded-2xl shadow-xs text-center">
            <div className="text-4xl mb-3 select-none">🎂</div>
            <h2 className="text-base font-bold text-slate-800 mb-1">
              Aún no tienes pedidos registrados
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Explora nuestro catálogo y agenda tu primer postre artesanal.
            </p>
            <button
              type="button"
              onClick={onVolverCatalogo}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-xl transition cursor-pointer"
            >
              Ir al catálogo
            </button>
          </div>
        )}

        {/* Listado de Pedidos */}
        {!cargando && !errorCarga && pedidos.length > 0 && (
          <div className="space-y-5">
            {pedidos.map((pedido) => {
              const infoEstado = obtenerInfoEstado(pedido.estado);
              const infoCanal = obtenerInfoCanal(pedido.canalOrigen);
              const puedeCancelar = pedido.estado === 'Pendiente';
              const confirmandoCancelar = confirmandoCancelarId === pedido.id;
              const estaCancelando = cancelandoId === pedido.id;
              const mostrarWhatsApp =
                Number(pedido.saldoPendiente) > 0 &&
                pedido.estado !== 'Cancelado' &&
                pedido.estado !== 'Entregado';

              return (
                <article
                  key={pedido.id}
                  className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
                >
                  {/* Encabezado de tarjeta */}
                  <div className="px-5 py-4 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-black text-slate-900">
                        Pedido #{pedido.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${infoEstado.badgeClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${infoEstado.dotClass}`} />
                        {infoEstado.etiqueta}
                      </span>
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${infoCanal.badgeClass}`}
                      >
                        {infoCanal.etiqueta}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        Creado: <strong className="text-slate-700">{formatearFechaHora(pedido.fechaCreacion)}</strong>
                      </span>
                      <span>
                        Entrega: <strong className="text-amber-700">{formatearFechaHora(pedido.fechaEntrega)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Cuerpo: detalles y notas */}
                  <div className="p-5 space-y-4">
                    <div className="space-y-2.5">
                      {(pedido.detalles || []).map((detalle) => (
                        <div
                          key={detalle.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {detalle.cantidad} × {detalle.nombrePostre}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatearMoneda(detalle.precioUnitario)} c/u
                            </p>
                            {detalle.notasPersonalizacion && (
                              <p className="mt-1 text-xs text-amber-900 bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1 inline-block">
                                Personalización: {detalle.notasPersonalizacion}
                              </p>
                            )}
                          </div>
                          <span className="text-sm font-bold text-slate-900 shrink-0">
                            {formatearMoneda(detalle.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {pedido.notas && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                        <span className="font-semibold text-slate-700">Notas del pedido: </span>
                        {pedido.notas}
                      </div>
                    )}

                    {/* Resumen Financiero */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                        <p className="text-xs text-slate-500">Total</p>
                        <p className="text-base font-black text-slate-900">
                          {formatearMoneda(pedido.total)}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/70">
                        <p className="text-xs text-emerald-700">Anticipo registrado</p>
                        <p className="text-base font-bold text-emerald-800">
                          {formatearMoneda(pedido.anticipo)}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/70">
                        <p className="text-xs text-amber-800">Saldo pendiente</p>
                        <p className="text-base font-black text-amber-700">
                          {formatearMoneda(pedido.saldoPendiente)}
                        </p>
                      </div>
                    </div>

                    {/* Acciones */}
                    {(puedeCancelar || mostrarWhatsApp) && (
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          {mostrarWhatsApp && (
                            <a
                              href={obtenerUrlWhatsAppPedido(pedido)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition"
                            >
                              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.461 3.49 1.337 5.012L2 22l5.098-1.336a9.97 9.97 0 004.933 1.298h.004c5.526 0 10.023-4.496 10.023-10.023C22.058 6.496 17.562 2 12.031 2zm5.835 14.185c-.248.698-1.44 1.334-1.998 1.416-.513.076-1.161.108-1.874-.118-.434-.138-.99-.322-1.703-.63-2.996-1.293-4.952-4.316-5.102-4.515-.149-.199-1.219-1.622-1.219-3.095s.771-2.196 1.045-2.495c.274-.299.597-.374.796-.374.199 0 .398.002.573.01.184.009.431-.07.674.514.249.597.846 2.069.921 2.219.075.149.124.324.025.523-.1.199-.149.324-.299.498-.149.174-.314.389-.448.523-.149.149-.304.311-.131.61.174.299.774 1.276 1.662 2.067 1.142 1.018 2.104 1.334 2.403 1.483.299.149.473.124.647-.075.174-.199.747-.871.946-1.17.199-.299.398-.249.672-.149.274.1 1.742.821 2.041.971.299.149.498.224.573.349.075.125.075.722-.173 1.42z" />
                              </svg>
                              <span>Coordinar / enviar anticipo por WhatsApp</span>
                            </a>
                          )}
                        </div>

                        {puedeCancelar && (
                          confirmandoCancelar ? (
                            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
                              <span className="text-xs font-medium text-rose-800">
                                ¿Cancelar este pedido?
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCancelarPedido(pedido.id)}
                                disabled={estaCancelando}
                                className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 transition cursor-pointer"
                              >
                                {estaCancelando ? 'Cancelando...' : 'Sí, cancelar'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmandoCancelarId(null)}
                                disabled={estaCancelando}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white transition cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmandoCancelarId(pedido.id)}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                            >
                              Cancelar pedido
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
