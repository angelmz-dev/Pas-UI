import { useState, useEffect, useRef, useCallback } from 'react';
import { getPostres } from '../../services/postreService';
import { crearPedidoAdmin } from '../../services/pedidoService';
import {
  LISTA_CANALES_ORIGEN,
  formatearMoneda,
  obtenerMinDateTimeLocalHoyInicio,
} from '../../utils/pedidos';

export default function PedidoAdminFormModal({ onCreado, onClose }) {
  const [postres, setPostres] = useState([]);
  const [cargandoPostres, setCargandoPostres] = useState(true);
  const [errorPostres, setErrorPostres] = useState('');

  // Campos del pedido
  const [nombreCliente, setNombreCliente] = useState('');
  const [telefonoCliente, setTelefonoCliente] = useState('');
  const [canalOrigen, setCanalOrigen] = useState('WhatsApp');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [anticipo, setAnticipo] = useState('');
  const [notas, setNotas] = useState('');

  // Líneas de productos con identificador único local (nunca idPostre ni índice)
  const nextLineaIdRef = useRef(2);
  const [lineas, setLineas] = useState(() => [
    { uid: 1, idPostre: '', cantidad: '1', notasPersonalizacion: '' },
  ]);

  const [minFechaEntrega] = useState(() => obtenerMinDateTimeLocalHoyInicio());
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');

  const handleClose = useCallback(() => {
    if (guardando) return;
    onClose();
  }, [guardando, onClose]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  useEffect(() => {
    let activo = true;

    const cargarPostresActivos = async () => {
      try {
        const data = await getPostres();
        if (!activo) return;
        const lista = Array.isArray(data) ? data : [];
        setPostres(lista);
        if (lista.length > 0) {
          setLineas((prev) =>
            prev.map((linea, idx) =>
              idx === 0 && !linea.idPostre
                ? { ...linea, idPostre: String(lista[0].id) }
                : linea
            )
          );
        }
      } catch (err) {
        if (!activo) return;
        setErrorPostres(err.message || 'No se pudieron cargar los postres activos.');
      } finally {
        if (activo) {
          setCargandoPostres(false);
        }
      }
    };

    cargarPostresActivos();

    return () => {
      activo = false;
    };
  }, []);

  const agregarLinea = () => {
    const uid = nextLineaIdRef.current++;
    const defaultPostreId = postres[0]?.id !== undefined ? String(postres[0].id) : '';
    setLineas((prev) => [
      ...prev,
      { uid, idPostre: defaultPostreId, cantidad: '1', notasPersonalizacion: '' },
    ]);
  };

  const actualizarLinea = (uid, campo, valor) => {
    setLineas((prev) =>
      prev.map((linea) => (linea.uid === uid ? { ...linea, [campo]: valor } : linea))
    );
  };

  const eliminarLinea = (uid) => {
    setLineas((prev) => (prev.length > 1 ? prev.filter((linea) => linea.uid !== uid) : prev));
  };

  // Cálculo en vivo de Total y Saldo pendiente
  const mapaPostres = new Map(postres.map((p) => [String(p.id), p]));

  const totalCalculado = lineas.reduce((acc, linea) => {
    const postre = mapaPostres.get(String(linea.idPostre));
    const cantidadNum = Number(linea.cantidad);
    if (!postre || !Number.isFinite(cantidadNum) || cantidadNum <= 0) return acc;
    return acc + Number(postre.precio ?? 0) * cantidadNum;
  }, 0);

  const anticipoNumero = anticipo === '' ? 0 : Number(anticipo);
  const anticipoExcedeTotal =
    Number.isFinite(anticipoNumero) && anticipoNumero > totalCalculado && totalCalculado > 0;
  const saldoPendienteCalculado = Number.isFinite(anticipoNumero)
    ? Math.max(0, totalCalculado - anticipoNumero)
    : totalCalculado;

  const sinPostresActivos = !cargandoPostres && postres.length === 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando || cargandoPostres || sinPostresActivos) return;

    if (!nombreCliente.trim()) {
      setErrorFormulario('Ingresa el nombre del cliente.');
      return;
    }

    if (!fechaEntrega.trim()) {
      setErrorFormulario('Selecciona la fecha y hora de entrega.');
      return;
    }

    if (fechaEntrega < minFechaEntrega) {
      setErrorFormulario('La fecha de entrega no puede ser anterior al inicio del día de hoy.');
      return;
    }

    if (lineas.length === 0) {
      setErrorFormulario('Agrega al menos un postre al pedido.');
      return;
    }

    for (const linea of lineas) {
      const idNum = Number(linea.idPostre);
      const cantNum = Number(linea.cantidad);
      if (!Number.isFinite(idNum) || idNum <= 0) {
        setErrorFormulario('Selecciona un postre válido en todas las líneas.');
        return;
      }
      if (!Number.isInteger(cantNum) || cantNum <= 0) {
        setErrorFormulario('La cantidad de cada postre debe ser un número entero mayor a 0.');
        return;
      }
    }

    if (!Number.isFinite(anticipoNumero) || anticipoNumero < 0) {
      setErrorFormulario('El anticipo debe ser un monto igual o mayor a 0.');
      return;
    }

    if (anticipoNumero > totalCalculado) {
      setErrorFormulario(
        `El anticipo (${formatearMoneda(anticipoNumero)}) no puede superar el total (${formatearMoneda(totalCalculado)}).`
      );
      return;
    }

    try {
      setGuardando(true);
      setErrorFormulario('');

      const creado = await crearPedidoAdmin({
        nombreCliente,
        telefonoCliente,
        canalOrigen,
        fechaEntrega,
        anticipo: anticipoNumero,
        notas,
        items: lineas.map((linea) => ({
          idPostre: Number(linea.idPostre),
          cantidad: Number(linea.cantidad),
          notasPersonalizacion: linea.notasPersonalizacion,
        })),
      });

      onCreado(creado);
    } catch (err) {
      setErrorFormulario(err.message || 'No se pudo registrar el pedido.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Nuevo pedido omnicanal"
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Nuevo Pedido Manual (Omnicanal)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Registra pedidos recibidos por WhatsApp, Instagram, Local o Web.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={guardando}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            aria-label="Cerrar formulario"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cuerpo */}
        <form
          id="pedido-admin-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {errorPostres && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {errorPostres}
            </div>
          )}

          {sinPostresActivos && !errorPostres && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              No hay postres activos disponibles en el catálogo. Activa o crea al menos un postre antes de registrar pedidos.
            </div>
          )}

          {errorFormulario && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {errorFormulario}
            </div>
          )}

          {/* Datos del cliente y entrega */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nombre del cliente *
              </label>
              <input
                type="text"
                value={nombreCliente}
                onChange={(e) => setNombreCliente(e.target.value)}
                placeholder="Ej. María López"
                disabled={guardando}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Teléfono (opcional)
              </label>
              <input
                type="tel"
                value={telefonoCliente}
                onChange={(e) => setTelefonoCliente(e.target.value)}
                placeholder="Ej. 5512345678"
                disabled={guardando}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Canal de origen *
              </label>
              <select
                value={canalOrigen}
                onChange={(e) => setCanalOrigen(e.target.value)}
                disabled={guardando}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              >
                {LISTA_CANALES_ORIGEN.map((canal) => (
                  <option key={canal.valor} value={canal.valor}>
                    {canal.etiqueta}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Fecha y hora de entrega *
              </label>
              <input
                type="datetime-local"
                value={fechaEntrega}
                min={minFechaEntrega}
                onChange={(e) => setFechaEntrega(e.target.value)}
                disabled={guardando}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              />
            </div>
          </div>

          {/* Líneas de productos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Productos del pedido *</h3>
              <button
                type="button"
                onClick={agregarLinea}
                disabled={guardando || cargandoPostres || sinPostresActivos}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 disabled:opacity-50 transition cursor-pointer"
              >
                + Agregar línea
              </button>
            </div>

            {cargandoPostres ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 animate-pulse">
                Cargando catálogo de postres activos...
              </div>
            ) : (
              <div className="space-y-3">
                {lineas.map((linea) => {
                  const postreSel = mapaPostres.get(String(linea.idPostre));
                  const cantNum = Number(linea.cantidad);
                  const subtotalLinea =
                    postreSel && Number.isFinite(cantNum) && cantNum > 0
                      ? Number(postreSel.precio ?? 0) * cantNum
                      : 0;

                  return (
                    <div
                      key={linea.uid}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-7">
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Postre *
                          </label>
                          <select
                            value={linea.idPostre}
                            onChange={(e) =>
                              actualizarLinea(linea.uid, 'idPostre', e.target.value)
                            }
                            disabled={guardando || sinPostresActivos}
                            required
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                          >
                            {postres.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.nombre} — {formatearMoneda(p.precio)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Cantidad *
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={linea.cantidad}
                            onChange={(e) =>
                              actualizarLinea(linea.uid, 'cantidad', e.target.value)
                            }
                            disabled={guardando}
                            required
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                          />
                        </div>

                        <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-2 pb-1">
                          <span className="text-sm font-bold text-slate-900">
                            {formatearMoneda(subtotalLinea)}
                          </span>
                          {lineas.length > 1 && (
                            <button
                              type="button"
                              onClick={() => eliminarLinea(linea.uid)}
                              disabled={guardando}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-40 transition cursor-pointer"
                              title="Eliminar línea"
                              aria-label="Eliminar línea"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Notas de personalización (opcional)
                        </label>
                        <input
                          type="text"
                          value={linea.notasPersonalizacion}
                          onChange={(e) =>
                            actualizarLinea(
                              linea.uid,
                              'notasPersonalizacion',
                              e.target.value
                            )
                          }
                          disabled={guardando}
                          placeholder='Ej. Dedicatoria "Felicidades Ana", betún rosa, sin nuez...'
                          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Anticipo, Notas y Resumen Financiero */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Anticipo inicial (MXN)
                </label>
                {totalCalculado > 0 && (
                  <button
                    type="button"
                    onClick={() => setAnticipo(String(totalCalculado.toFixed(2)))}
                    disabled={guardando}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                  >
                    Liquidar total
                  </button>
                )}
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                max={totalCalculado > 0 ? totalCalculado : undefined}
                value={anticipo}
                onChange={(e) => setAnticipo(e.target.value)}
                placeholder="0.00"
                disabled={guardando}
                className={`w-full px-3.5 py-2.5 text-sm bg-slate-50 border rounded-xl text-slate-800 focus:bg-white focus:outline-none transition disabled:opacity-60 ${
                  anticipoExcedeTotal
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-slate-200 focus:border-amber-500'
                }`}
              />
              {anticipoExcedeTotal && (
                <p className="text-xs text-rose-600 mt-1">
                  El anticipo no puede superar el total del pedido.
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex flex-col justify-center space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Total calculado:</span>
                <span className="font-bold text-slate-900">
                  {formatearMoneda(totalCalculado)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-amber-900">Saldo pendiente:</span>
                <span className="font-black text-amber-700">
                  {formatearMoneda(saldoPendienteCalculado)}
                </span>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Notas generales (opcional)
              </label>
              <textarea
                rows="2"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Referencias de entrega, empaque, horario acordado..."
                disabled={guardando}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60 resize-none"
              />
            </div>
          </div>
        </form>

        {/* Pie del Modal */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            disabled={guardando}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="pedido-admin-form"
            disabled={guardando || cargandoPostres || sinPostresActivos || anticipoExcedeTotal}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-xs cursor-pointer"
          >
            {guardando ? 'Registrando...' : 'Registrar Pedido'}
          </button>
        </div>
      </div>
    </div>
  );
}
