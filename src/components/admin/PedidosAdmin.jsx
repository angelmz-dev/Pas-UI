import { useState, useEffect } from 'react';
import {
  getPedidosAdmin,
  cambiarEstadoPedido,
  registrarAnticipoPedido,
} from '../../services/pedidoService';
import {
  LISTA_CANALES_ORIGEN,
  LISTA_ESTADOS_PEDIDO,
  formatearFechaHora,
  formatearMoneda,
  obtenerInfoCanal,
  obtenerInfoEstado,
  obtenerTransicionesValidas,
} from '../../utils/pedidos';
import PedidoAdminFormModal from './PedidoAdminFormModal';

const ETIQUETAS_ACCION_ESTADO = {
  Confirmado: 'Confirmar pedido',
  EnProduccion: 'Iniciar producción',
  Listo: 'Marcar como Listo',
  Entregado: 'Marcar Entregado',
  Cancelado: 'Cancelar',
};

export default function PedidosAdmin() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [recargaKey, setRecargaKey] = useState(0);

  // Filtros
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [canalFiltro, setCanalFiltro] = useState('');
  const [desdeFiltro, setDesdeFiltro] = useState('');
  const [hastaFiltro, setHastaFiltro] = useState('');

  // Modal de alta manual omnicanal
  const [modalNuevoAbierto, setModalNuevoAbierto] = useState(false);

  // Acciones por pedido
  const [procesandoEstadoId, setProcesandoEstadoId] = useState(null);
  const [confirmandoCancelarId, setConfirmandoCancelarId] = useState(null);

  // Control inline de anticipo
  const [editandoAnticipoId, setEditandoAnticipoId] = useState(null);
  const [montoAnticipoInput, setMontoAnticipoInput] = useState('');
  const [errorAnticipoLocal, setErrorAnticipoLocal] = useState('');
  const [guardandoAnticipoId, setGuardandoAnticipoId] = useState(null);

  // Alerta general
  const [alerta, setAlerta] = useState({ tipo: '', texto: '' });

  const errorRangoFechas =
    desdeFiltro && hastaFiltro && desdeFiltro > hastaFiltro
      ? 'La fecha "Desde" no puede ser posterior a la fecha "Hasta".'
      : '';

  useEffect(() => {
    if (errorRangoFechas) {
      return undefined;
    }

    let activo = true;

    const cargarAgenda = async () => {
      try {
        const data = await getPedidosAdmin({
          estado: estadoFiltro,
          canal: canalFiltro,
          desde: desdeFiltro,
          hasta: hastaFiltro,
        });
        if (!activo) return;
        setPedidos(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!activo) return;
        setErrorCarga(err.message || 'No se pudo cargar la agenda de pedidos.');
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarAgenda();

    return () => {
      activo = false;
    };
  }, [estadoFiltro, canalFiltro, desdeFiltro, hastaFiltro, recargaKey, errorRangoFechas]);

  const dispararRecarga = () => {
    setCargando(true);
    setErrorCarga('');
    setRecargaKey((prev) => prev + 1);
  };

  const handleCambioEstadoFiltro = (valor) => {
    setEstadoFiltro(valor);
    if (!errorRangoFechas) {
      setCargando(true);
      setErrorCarga('');
    }
  };

  const handleCambioCanalFiltro = (valor) => {
    setCanalFiltro(valor);
    if (!errorRangoFechas) {
      setCargando(true);
      setErrorCarga('');
    }
  };

  const handleCambioDesde = (valor) => {
    setDesdeFiltro(valor);
    const rangoValido = !(valor && hastaFiltro && valor > hastaFiltro);
    if (rangoValido) {
      setCargando(true);
      setErrorCarga('');
    }
  };

  const handleCambioHasta = (valor) => {
    setHastaFiltro(valor);
    const rangoValido = !(desdeFiltro && valor && desdeFiltro > valor);
    if (rangoValido) {
      setCargando(true);
      setErrorCarga('');
    }
  };

  const limpiarFiltros = () => {
    setEstadoFiltro('');
    setCanalFiltro('');
    setDesdeFiltro('');
    setHastaFiltro('');
    setCargando(true);
    setErrorCarga('');
  };

  const hayFiltrosActivos = Boolean(
    estadoFiltro || canalFiltro || desdeFiltro || hastaFiltro
  );

  // Transiciones de estado
  const handleCambiarEstado = async (pedido, nuevoEstado) => {
    if (procesandoEstadoId) return;

    try {
      setProcesandoEstadoId(pedido.id);
      setAlerta({ tipo: '', texto: '' });
      const actualizado = await cambiarEstadoPedido(pedido.id, nuevoEstado);
      setPedidos((prev) =>
        prev.map((item) => (item.id === pedido.id ? { ...item, ...actualizado } : item))
      );
      setConfirmandoCancelarId(null);
      if (nuevoEstado === 'Cancelado' && editandoAnticipoId === pedido.id) {
        setEditandoAnticipoId(null);
      }
      const infoNuevo = obtenerInfoEstado(actualizado?.estado || nuevoEstado);
      setAlerta({
        tipo: 'exito',
        texto: `Pedido #${pedido.id} actualizado a "${infoNuevo.etiqueta}".`,
      });
    } catch (err) {
      setConfirmandoCancelarId(null);
      setAlerta({
        tipo: 'error',
        texto: err.message || 'No se pudo actualizar el estado del pedido.',
      });
    } finally {
      setProcesandoEstadoId(null);
    }
  };

  // Control inline de anticipo
  const abrirEditorAnticipo = (pedido) => {
    if (pedido.estado === 'Cancelado') return;
    setConfirmandoCancelarId(null);
    setErrorAnticipoLocal('');
    setEditandoAnticipoId(pedido.id);
    setMontoAnticipoInput(String(pedido.anticipo ?? 0));
  };

  const cerrarEditorAnticipo = () => {
    if (guardandoAnticipoId) return;
    setEditandoAnticipoId(null);
    setMontoAnticipoInput('');
    setErrorAnticipoLocal('');
  };

  const handleGuardarAnticipo = async (pedido) => {
    if (guardandoAnticipoId || pedido.estado === 'Cancelado') return;

    const monto = montoAnticipoInput === '' ? 0 : Number(montoAnticipoInput);
    const total = Number(pedido.total ?? 0);

    if (!Number.isFinite(monto) || monto < 0) {
      setErrorAnticipoLocal('El anticipo debe ser mayor o igual a 0.');
      return;
    }

    if (monto > total) {
      setErrorAnticipoLocal(
        `El anticipo no puede superar el total (${formatearMoneda(total)}).`
      );
      return;
    }

    try {
      setGuardandoAnticipoId(pedido.id);
      setErrorAnticipoLocal('');
      setAlerta({ tipo: '', texto: '' });

      const actualizado = await registrarAnticipoPedido(pedido.id, monto);
      setPedidos((prev) =>
        prev.map((item) => (item.id === pedido.id ? { ...item, ...actualizado } : item))
      );
      setEditandoAnticipoId(null);
      setMontoAnticipoInput('');
      setAlerta({
        tipo: 'exito',
        texto: `Anticipo del pedido #${pedido.id} actualizado a ${formatearMoneda(actualizado?.anticipo ?? monto)}.`,
      });
    } catch (err) {
      setErrorAnticipoLocal(err.message || 'No se pudo actualizar el anticipo.');
    } finally {
      setGuardandoAnticipoId(null);
    }
  };

  const handlePedidoCreado = (nuevoPedido) => {
    setModalNuevoAbierto(false);
    setAlerta({
      tipo: 'exito',
      texto: `Pedido #${nuevoPedido?.id ?? ''} registrado correctamente en la agenda.`,
    });
    dispararRecarga();
  };

  return (
    <section className="space-y-6">
      {/* Barra de filtros y alta manual */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-800">Filtros de Agenda</h2>
            {!cargando && !errorRangoFechas && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
            <button
              type="button"
              onClick={() => setModalNuevoAbierto(true)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 transition shadow-xs cursor-pointer"
            >
              + Nuevo Pedido
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Estado</label>
            <select
              value={estadoFiltro}
              onChange={(e) => handleCambioEstadoFiltro(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:border-amber-500 focus:outline-none transition"
            >
              <option value="">Todos los estados</option>
              {LISTA_ESTADOS_PEDIDO.map((estado) => (
                <option key={estado.valor} value={estado.valor}>
                  {estado.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Canal</label>
            <select
              value={canalFiltro}
              onChange={(e) => handleCambioCanalFiltro(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:border-amber-500 focus:outline-none transition"
            >
              <option value="">Todos los canales</option>
              {LISTA_CANALES_ORIGEN.map((canal) => (
                <option key={canal.valor} value={canal.valor}>
                  {canal.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Entrega desde</label>
            <input
              type="date"
              value={desdeFiltro}
              onChange={(e) => handleCambioDesde(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:border-amber-500 focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Entrega hasta</label>
            <input
              type="date"
              value={hastaFiltro}
              onChange={(e) => handleCambioHasta(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:border-amber-500 focus:outline-none transition"
            />
          </div>
        </div>

        {errorRangoFechas && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
            {errorRangoFechas}
          </div>
        )}
      </div>

      {/* Alertas de operación */}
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

      {/* Estado de carga */}
      {cargando && !errorRangoFechas && (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between">
                <div className="h-5 bg-slate-200 rounded w-40" />
                <div className="h-5 bg-slate-200 rounded-full w-28" />
              </div>
              <div className="h-20 bg-slate-100 rounded-xl" />
              <div className="h-10 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Error de servidor */}
      {errorCarga && !cargando && !errorRangoFechas && (
        <div className="p-8 bg-white border border-rose-200 rounded-2xl shadow-xs text-center">
          <p className="text-sm text-rose-600 mb-3">{errorCarga}</p>
          <button
            type="button"
            onClick={dispararRecarga}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Agenda vacía */}
      {!cargando && !errorCarga && !errorRangoFechas && pedidos.length === 0 && (
        <div className="p-10 bg-white border border-slate-200 rounded-2xl shadow-xs text-center">
          <div className="text-4xl mb-2 select-none">📋</div>
          <p className="text-sm font-semibold text-slate-800 mb-1">
            {hayFiltrosActivos
              ? 'No hay pedidos que coincidan con estos filtros'
              : 'No hay pedidos registrados en la agenda'}
          </p>
          <p className="text-xs text-slate-500">
            {hayFiltrosActivos
              ? 'Ajusta o limpia los filtros para ver otras entregas.'
              : 'Usa "+ Nuevo Pedido" para registrar pedidos recibidos por WhatsApp, Instagram o Local.'}
          </p>
        </div>
      )}

      {/* Listado de Agenda */}
      {!cargando && !errorCarga && !errorRangoFechas && pedidos.length > 0 && (
        <div className="space-y-4">
          {pedidos.map((pedido) => {
            const infoEstado = obtenerInfoEstado(pedido.estado);
            const infoCanal = obtenerInfoCanal(pedido.canalOrigen);
            const transiciones = obtenerTransicionesValidas(pedido.estado);
            const procesandoEstado = procesandoEstadoId === pedido.id;
            const confirmandoCancelar = confirmandoCancelarId === pedido.id;
            const editandoAnticipo = editandoAnticipoId === pedido.id;
            const guardandoAnticipo = guardandoAnticipoId === pedido.id;
            const esCancelado = pedido.estado === 'Cancelado';

            return (
              <article
                key={pedido.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
              >
                {/* Encabezado */}
                <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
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
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${infoCanal.badgeClass}`}
                    >
                      {infoCanal.etiqueta}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                    <span className="text-slate-600">
                      Cliente:{' '}
                      <strong className="text-slate-900">
                        {pedido.nombreCliente || 'Sin nombre'}
                      </strong>
                      {pedido.telefonoCliente && (
                        <span className="text-slate-500"> · {pedido.telefonoCliente}</span>
                      )}
                    </span>
                    <span className="text-slate-600">
                      Entrega:{' '}
                      <strong className="text-amber-700">
                        {formatearFechaHora(pedido.fechaEntrega)}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Detalle y finanzas */}
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Productos */}
                    <div className="lg:col-span-8 space-y-2.5">
                      {(pedido.detalles || []).map((detalle) => (
                        <div
                          key={detalle.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {detalle.cantidad} × {detalle.nombrePostre}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatearMoneda(detalle.precioUnitario)} c/u
                            </p>
                            {detalle.notasPersonalizacion && (
                              <p className="mt-1.5 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                                Personalización: {detalle.notasPersonalizacion}
                              </p>
                            )}
                          </div>
                          <span className="text-sm font-bold text-slate-900 shrink-0">
                            {formatearMoneda(detalle.subtotal)}
                          </span>
                        </div>
                      ))}

                      {pedido.notas && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">Notas generales: </span>
                          {pedido.notas}
                        </div>
                      )}
                    </div>

                    {/* Resumen financiero + control de anticipo */}
                    <div className="lg:col-span-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between space-y-3">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Total:</span>
                          <span className="font-bold text-slate-900">
                            {formatearMoneda(pedido.total)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-emerald-700">
                          <span>Anticipo:</span>
                          <span className="font-bold">
                            {formatearMoneda(pedido.anticipo)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-amber-800 pt-2 border-t border-slate-200">
                          <span className="font-semibold">Saldo pendiente:</span>
                          <span className="font-black">
                            {formatearMoneda(pedido.saldoPendiente)}
                          </span>
                        </div>
                      </div>

                      {esCancelado ? (
                        <p className="text-[11px] text-slate-400 italic">
                          Anticipo deshabilitado en pedidos cancelados.
                        </p>
                      ) : editandoAnticipo ? (
                        <div className="space-y-2 pt-2 border-t border-slate-200">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-700">
                              Anticipo acumulado
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setMontoAnticipoInput(String(Number(pedido.total ?? 0).toFixed(2)))
                              }
                              disabled={guardandoAnticipo}
                              className="text-[11px] font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                            >
                              Liquidar total
                            </button>
                          </div>

                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max={Number(pedido.total ?? 0)}
                            value={montoAnticipoInput}
                            onChange={(e) => setMontoAnticipoInput(e.target.value)}
                            disabled={guardandoAnticipo}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-amber-500 focus:outline-none"
                          />

                          {errorAnticipoLocal && (
                            <p className="text-xs text-rose-600">{errorAnticipoLocal}</p>
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleGuardarAnticipo(pedido)}
                              disabled={guardandoAnticipo}
                              className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 transition cursor-pointer"
                            >
                              {guardandoAnticipo ? 'Guardando...' : 'Guardar'}
                            </button>
                            <button
                              type="button"
                              onClick={cerrarEditorAnticipo}
                              disabled={guardandoAnticipo}
                              className="py-1.5 px-3 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => abrirEditorAnticipo(pedido)}
                          className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition cursor-pointer"
                        >
                          Registrar / Actualizar anticipo
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Acciones de máquina de estados */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      Creado el {formatearFechaHora(pedido.fechaCreacion)}
                    </span>

                    {transiciones.length === 0 ? (
                      <span className="text-xs font-medium text-slate-400 italic">
                        Estado final — sin transiciones pendientes
                      </span>
                    ) : confirmandoCancelar ? (
                      <div className="flex flex-wrap items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
                        <span className="text-xs font-medium text-rose-800">
                          ¿Confirmar cancelación del pedido #{pedido.id}?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCambiarEstado(pedido, 'Cancelado')}
                          disabled={procesandoEstado}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 transition cursor-pointer"
                        >
                          {procesandoEstado ? 'Cancelando...' : 'Sí, cancelar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmandoCancelarId(null)}
                          disabled={procesandoEstado}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white transition cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        {transiciones.map((destino) => {
                          const esAccionCancelar = destino === 'Cancelado';
                          return (
                            <button
                              key={destino}
                              type="button"
                              onClick={() => {
                                if (esAccionCancelar) {
                                  setConfirmandoCancelarId(pedido.id);
                                } else {
                                  handleCambiarEstado(pedido, destino);
                                }
                              }}
                              disabled={procesandoEstado}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                                esAccionCancelar
                                  ? 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200'
                                  : 'text-white bg-amber-600 hover:bg-amber-700 shadow-xs'
                              }`}
                            >
                              {procesandoEstado && !esAccionCancelar
                                ? 'Actualizando...'
                                : ETIQUETAS_ACCION_ESTADO[destino] || destino}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal de pedido manual omnicanal */}
      {modalNuevoAbierto && (
        <PedidoAdminFormModal
          onCreado={handlePedidoCreado}
          onClose={() => setModalNuevoAbierto(false)}
        />
      )}
    </section>
  );
}
