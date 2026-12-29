import { useState, useEffect } from 'react';
import {
  getPostresAdmin,
  crearPostre,
  actualizarPostre,
  cambiarEstadoPostre,
  eliminarPostre,
} from '../../services/postreService';
import { getCategorias } from '../../services/categoriaService';
import PostreFormModal from './PostreFormModal';

function MiniaturaPostre({ url, nombre }) {
  const urlLimpia = typeof url === 'string' ? url.trim() : '';
  const [urlFallida, setUrlFallida] = useState(null);
  const mostrarImagen = Boolean(urlLimpia) && urlFallida !== urlLimpia;

  return (
    <div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-50 border border-slate-200 flex items-center justify-center shrink-0">
      {mostrarImagen ? (
        <img
          key={urlLimpia}
          src={urlLimpia}
          alt={nombre}
          loading="lazy"
          onError={() => setUrlFallida(urlLimpia)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-xl select-none">🧁</span>
      )}
    </div>
  );
}

export default function PostresAdmin() {
  const [postres, setPostres] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [recargaKey, setRecargaKey] = useState(0);

  // Filtro rápido en tabla admin
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  // Modal crear / editar
  const [modalAbierto, setModalAbierto] = useState(false);
  const [postreEditando, setPostreEditando] = useState(null);
  const [guardandoModal, setGuardandoModal] = useState(false);
  const [errorModal, setErrorModal] = useState('');

  // Acciones por ítem
  const [procesandoEstadoId, setProcesandoEstadoId] = useState(null);
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);

  // Alerta general (incluye 409 con opción directa de desactivar)
  const [alerta, setAlerta] = useState({
    tipo: '',
    texto: '',
    postreSugeridoDesactivar: null,
  });

  useEffect(() => {
    let activo = true;

    const cargarDatos = async () => {
      try {
        const [dataPostres, dataCategorias] = await Promise.all([
          getPostresAdmin(),
          getCategorias(),
        ]);
        if (!activo) return;
        setPostres(Array.isArray(dataPostres) ? dataPostres : []);
        setCategorias(Array.isArray(dataCategorias) ? dataCategorias : []);
      } catch (err) {
        if (!activo) return;
        setErrorCarga(err.message || 'No se pudieron cargar los postres.');
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarDatos();

    return () => {
      activo = false;
    };
  }, [recargaKey]);

  const recargarLista = () => {
    setCargando(true);
    setErrorCarga('');
    setRecargaKey((prev) => prev + 1);
  };

  const abrirModalCrear = () => {
    setPostreEditando(null);
    setErrorModal('');
    setModalAbierto(true);
  };

  const abrirModalEditar = (postre) => {
    setPostreEditando(postre);
    setErrorModal('');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardandoModal) return;
    setModalAbierto(false);
    setPostreEditando(null);
    setErrorModal('');
  };

  const handleGuardarPostre = async (payload) => {
    try {
      setGuardandoModal(true);
      setErrorModal('');

      const categoriaNombreFallback =
        categorias.find((cat) => cat.id === payload.idCategoria)?.nombre || '';

      if (postreEditando) {
        const actualizado = await actualizarPostre(postreEditando.id, payload);
        setPostres((prev) =>
          prev.map((item) =>
            item.id === postreEditando.id
              ? {
                  ...item,
                  ...payload,
                  ...actualizado,
                  categoriaNombre:
                    actualizado?.categoriaNombre || categoriaNombreFallback || item.categoriaNombre,
                }
              : item
          )
        );
        setAlerta({
          tipo: 'exito',
          texto: `Postre "${actualizado?.nombre || payload.nombre}" actualizado correctamente.`,
          postreSugeridoDesactivar: null,
        });
      } else {
        const creado = await crearPostre(payload);
        setPostres((prev) => [
          {
            ...payload,
            ...creado,
            categoriaNombre: creado?.categoriaNombre || categoriaNombreFallback,
          },
          ...prev,
        ]);
        setAlerta({
          tipo: 'exito',
          texto: `Postre "${creado?.nombre || payload.nombre}" creado correctamente.`,
          postreSugeridoDesactivar: null,
        });
      }

      setModalAbierto(false);
      setPostreEditando(null);
    } catch (err) {
      setErrorModal(err.message || 'No se pudo guardar el postre.');
    } finally {
      setGuardandoModal(false);
    }
  };

  const handleCambiarEstado = async (postre, nuevoEstado) => {
    if (procesandoEstadoId) return;

    try {
      setProcesandoEstadoId(postre.id);
      setAlerta({ tipo: '', texto: '', postreSugeridoDesactivar: null });
      const actualizado = await cambiarEstadoPostre(postre.id, nuevoEstado);
      setPostres((prev) =>
        prev.map((item) =>
          item.id === postre.id
            ? { ...item, ...actualizado, activo: actualizado?.activo ?? nuevoEstado }
            : item
        )
      );
      setAlerta({
        tipo: 'exito',
        texto: `Postre "${postre.nombre}" ${nuevoEstado ? 'activado' : 'desactivado'} correctamente.`,
        postreSugeridoDesactivar: null,
      });
    } catch (err) {
      setAlerta({
        tipo: 'error',
        texto: err.message || 'No se pudo actualizar el estado del postre.',
        postreSugeridoDesactivar: null,
      });
    } finally {
      setProcesandoEstadoId(null);
    }
  };

  const handleEliminar = async (postre) => {
    if (eliminandoId) return;

    try {
      setEliminandoId(postre.id);
      setAlerta({ tipo: '', texto: '', postreSugeridoDesactivar: null });
      await eliminarPostre(postre.id);
      setPostres((prev) => prev.filter((item) => item.id !== postre.id));
      setConfirmandoEliminarId(null);
      setAlerta({
        tipo: 'exito',
        texto: `Postre "${postre.nombre}" eliminado correctamente.`,
        postreSugeridoDesactivar: null,
      });
    } catch (err) {
      setConfirmandoEliminarId(null);
      const mensajeServidor = err.message || 'No se pudo eliminar el postre.';
      const esConflicto = err.status === 409;
      setAlerta({
        tipo: 'error',
        texto: esConflicto
          ? `${mensajeServidor} Te recomendamos desactivarlo en su lugar para ocultarlo del catálogo sin perder el historial de ventas.`
          : mensajeServidor,
        postreSugeridoDesactivar: esConflicto && postre.activo ? postre : null,
      });
    } finally {
      setEliminandoId(null);
    }
  };

  const postresFiltrados = postres.filter((postre) => {
    const coincideEstado =
      filtroEstado === 'todos' ||
      (filtroEstado === 'activos' && Boolean(postre.activo)) ||
      (filtroEstado === 'inactivos' && !postre.activo);

    const termino = filtroTexto.trim().toLowerCase();
    const coincideTexto =
      !termino ||
      (postre.nombre || '').toLowerCase().includes(termino) ||
      (postre.categoriaNombre || '').toLowerCase().includes(termino);

    return coincideEstado && coincideTexto;
  });

  const totalActivos = postres.filter((p) => p.activo).length;
  const totalInactivos = postres.length - totalActivos;

  return (
    <section className="space-y-6">
      {/* Barra superior de resumen y acciones */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700">
            Total: {postres.length}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Activos: {totalActivos}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
            Inactivos: {totalInactivos}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={filtroTexto}
            onChange={(e) => setFiltroTexto(e.target.value)}
            placeholder="Filtrar por nombre o categoría..."
            className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-amber-500 focus:outline-none transition sm:w-60"
          />

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white focus:border-amber-500 focus:outline-none transition"
            aria-label="Filtrar por estado"
          >
            <option value="todos">Todos los estados</option>
            <option value="activos">Solo activos</option>
            <option value="inactivos">Solo inactivos</option>
          </select>

          <button
            type="button"
            onClick={abrirModalCrear}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 transition shadow-xs cursor-pointer shrink-0"
          >
            + Nuevo Postre
          </button>
        </div>
      </div>

      {/* Alertas de operación */}
      {alerta.texto && (
        <div
          className={`p-4 rounded-xl border text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            alerta.tipo === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <p className="leading-relaxed">{alerta.texto}</p>
          <div className="flex items-center gap-2 shrink-0">
            {alerta.postreSugeridoDesactivar && (
              <button
                type="button"
                onClick={() => handleCambiarEstado(alerta.postreSugeridoDesactivar, false)}
                disabled={procesandoEstadoId === alerta.postreSugeridoDesactivar.id}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 transition cursor-pointer"
              >
                {procesandoEstadoId === alerta.postreSugeridoDesactivar.id
                  ? 'Desactivando...'
                  : 'Desactivar en su lugar'}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setAlerta({ tipo: '', texto: '', postreSugeridoDesactivar: null })
              }
              className="text-xs font-semibold opacity-70 hover:opacity-100 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Contenido: Tabla escritorio + Tarjetas móvil */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        {cargando ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 bg-slate-100 rounded-xl" />
            ))}
          </div>
        ) : errorCarga ? (
          <div className="p-8 text-center">
            <p className="text-sm text-rose-600 mb-3">{errorCarga}</p>
            <button
              type="button"
              onClick={recargarLista}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        ) : postresFiltrados.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            {postres.length === 0
              ? 'No hay postres registrados todavía. Haz clic en "+ Nuevo Postre" para agregar el primero.'
              : 'Ningún postre coincide con los filtros aplicados.'}
          </div>
        ) : (
          <>
            {/* Vista Tabla (Desktop) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Postre</th>
                    <th className="py-3.5 px-4">Categoría</th>
                    <th className="py-3.5 px-4">Precio</th>
                    <th className="py-3.5 px-4">Tipo</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {postresFiltrados.map((postre) => {
                    const procesandoEstado = procesandoEstadoId === postre.id;
                    const confirmandoEliminar = confirmandoEliminarId === postre.id;
                    const estaEliminando = eliminandoId === postre.id;

                    return (
                      <tr key={postre.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3 min-w-0">
                            <MiniaturaPostre url={postre.imagenUrl} nombre={postre.nombre} />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800 truncate">
                                {postre.nombre}
                              </p>
                              <p className="text-xs text-slate-500 truncate max-w-xs">
                                {postre.descripcion || 'Sin descripción'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          {postre.categoriaNombre || '—'}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                          ${Number(postre.precio ?? 0).toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {postre.esPersonalizable ? (
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              Personalizable
                            </span>
                          ) : (
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                              Estándar
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {postre.activo ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Activo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                              Inactivo
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {confirmandoEliminar ? (
                            <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
                              <span className="text-xs font-medium text-rose-700">¿Eliminar?</span>
                              <button
                                type="button"
                                onClick={() => handleEliminar(postre)}
                                disabled={estaEliminando}
                                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 transition cursor-pointer"
                              >
                                {estaEliminando ? 'Eliminando...' : 'Confirmar'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmandoEliminarId(null)}
                                disabled={estaEliminando}
                                className="px-2 py-1 rounded-md text-xs font-semibold text-slate-600 hover:bg-white transition cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCambiarEstado(postre, !postre.activo)}
                                disabled={procesandoEstado}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                                  postre.activo
                                    ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                                }`}
                              >
                                {procesandoEstado
                                  ? 'Actualizando...'
                                  : postre.activo
                                    ? 'Desactivar'
                                    : 'Activar'}
                              </button>
                              <button
                                type="button"
                                onClick={() => abrirModalEditar(postre)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmandoEliminarId(postre.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Vista Tarjetas (Móvil) */}
            <div className="md:hidden divide-y divide-slate-100">
              {postresFiltrados.map((postre) => {
                const procesandoEstado = procesandoEstadoId === postre.id;
                const confirmandoEliminar = confirmandoEliminarId === postre.id;
                const estaEliminando = eliminandoId === postre.id;

                return (
                  <div key={postre.id} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <MiniaturaPostre url={postre.imagenUrl} nombre={postre.nombre} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-slate-800 text-sm">{postre.nombre}</h3>
                          <span className="font-black text-slate-900 text-sm shrink-0">
                            ${Number(postre.precio ?? 0).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {postre.descripcion || 'Sin descripción'}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800">
                            {postre.categoriaNombre || 'Sin categoría'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              postre.esPersonalizable
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {postre.esPersonalizable ? 'Personalizable' : 'Estándar'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              postre.activo
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {postre.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {confirmandoEliminar ? (
                      <div className="flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                        <span className="text-xs font-medium text-rose-700">¿Eliminar este postre?</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEliminar(postre)}
                            disabled={estaEliminando}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white disabled:opacity-50 cursor-pointer"
                          >
                            {estaEliminando ? 'Eliminando...' : 'Confirmar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmandoEliminarId(null)}
                            disabled={estaEliminando}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 bg-white cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCambiarEstado(postre, !postre.activo)}
                          disabled={procesandoEstado}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                            postre.activo
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {procesandoEstado
                            ? 'Actualizando...'
                            : postre.activo
                              ? 'Desactivar'
                              : 'Activar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirModalEditar(postre)}
                          className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmandoEliminarId(postre.id)}
                          className="py-1.5 px-3 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Modal de creación / edición */}
      {modalAbierto && (
        <PostreFormModal
          key={postreEditando?.id ?? 'nuevo-postre'}
          postre={postreEditando}
          categorias={categorias}
          guardando={guardandoModal}
          errorServidor={errorModal}
          onGuardar={handleGuardarPostre}
          onClose={cerrarModal}
        />
      )}
    </section>
  );
}
