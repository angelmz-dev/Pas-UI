import { useState, useEffect } from 'react';
import {
  getCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from '../../services/categoriaService';

export default function CategoriasAdmin() {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [recargaKey, setRecargaKey] = useState(0);

  // Creación
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [creando, setCreando] = useState(false);

  // Edición inline
  const [editandoId, setEditandoId] = useState(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  // Eliminación con confirmación
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);

  // Feedback de acciones
  const [alerta, setAlerta] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    let activo = true;

    const cargarCategorias = async () => {
      try {
        const data = await getCategorias();
        if (!activo) return;
        setCategorias(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!activo) return;
        setErrorCarga(err.message || 'No se pudieron cargar las categorías.');
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarCategorias();

    return () => {
      activo = false;
    };
  }, [recargaKey]);

  const reintentarCarga = () => {
    setCargando(true);
    setErrorCarga('');
    setRecargaKey((prev) => prev + 1);
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    const nombreLimpio = nuevoNombre.trim();
    if (!nombreLimpio || creando) return;

    try {
      setCreando(true);
      setAlerta({ tipo: '', texto: '' });
      const creada = await crearCategoria({ nombre: nombreLimpio });
      setCategorias((prev) => [...prev, creada]);
      setNuevoNombre('');
      setAlerta({ tipo: 'exito', texto: `Categoría "${creada.nombre}" creada correctamente.` });
    } catch (err) {
      setAlerta({ tipo: 'error', texto: err.message || 'No se pudo crear la categoría.' });
    } finally {
      setCreando(false);
    }
  };

  const iniciarEdicion = (categoria) => {
    setConfirmandoEliminarId(null);
    setAlerta({ tipo: '', texto: '' });
    setEditandoId(categoria.id);
    setNombreEditado(categoria.nombre || '');
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombreEditado('');
  };

  const handleGuardarEdicion = async (id) => {
    const nombreLimpio = nombreEditado.trim();
    if (!nombreLimpio || guardandoEdicion) return;

    try {
      setGuardandoEdicion(true);
      setAlerta({ tipo: '', texto: '' });
      const actualizada = await actualizarCategoria(id, { nombre: nombreLimpio });
      setCategorias((prev) =>
        prev.map((cat) =>
          cat.id === id ? { ...cat, nombre: actualizada?.nombre ?? nombreLimpio } : cat
        )
      );
      cancelarEdicion();
      setAlerta({ tipo: 'exito', texto: 'Categoría actualizada correctamente.' });
    } catch (err) {
      setAlerta({ tipo: 'error', texto: err.message || 'No se pudo actualizar la categoría.' });
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const handleEliminar = async (categoria) => {
    if (eliminandoId) return;

    try {
      setEliminandoId(categoria.id);
      setAlerta({ tipo: '', texto: '' });
      await eliminarCategoria(categoria.id);
      setCategorias((prev) => prev.filter((cat) => cat.id !== categoria.id));
      setConfirmandoEliminarId(null);
      setAlerta({ tipo: 'exito', texto: `Categoría "${categoria.nombre}" eliminada.` });
    } catch (err) {
      setConfirmandoEliminarId(null);
      const mensajeBase = err.message || 'No se pudo eliminar la categoría.';
      setAlerta({
        tipo: 'error',
        texto:
          err.status === 409
            ? `No se puede eliminar "${categoria.nombre}": ${mensajeBase}`
            : mensajeBase,
      });
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Formulario de creación */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-800 mb-3">Nueva Categoría</h2>
        <form onSubmit={handleCrear} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nuevoNombre}
            onChange={(e) => setNuevoNombre(e.target.value)}
            placeholder="Ej. Pasteles de Boda, Tartas, Cupcakes..."
            disabled={creando}
            required
            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={creando || !nuevoNombre.trim()}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer shrink-0"
          >
            {creando ? 'Agregando...' : 'Agregar Categoría'}
          </button>
        </form>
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

      {/* Listado de categorías */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">Categorías Registradas</h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {categorias.length} total
          </span>
        </div>

        {cargando ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 bg-slate-100 rounded-xl" />
            ))}
          </div>
        ) : errorCarga ? (
          <div className="p-8 text-center">
            <p className="text-sm text-rose-600 mb-3">{errorCarga}</p>
            <button
              type="button"
              onClick={reintentarCarga}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        ) : categorias.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            Todavía no hay categorías creadas. Usa el formulario superior para agregar la primera.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categorias.map((categoria) => {
              const estaEditando = editandoId === categoria.id;
              const confirmandoEliminar = confirmandoEliminarId === categoria.id;
              const estaEliminando = eliminandoId === categoria.id;

              return (
                <div
                  key={categoria.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/70 transition"
                >
                  {estaEditando ? (
                    <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={nombreEditado}
                        onChange={(e) => setNombreEditado(e.target.value)}
                        disabled={guardandoEdicion}
                        autoFocus
                        className="flex-1 px-3 py-1.5 text-sm bg-white border border-amber-400 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-200"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleGuardarEdicion(categoria.id)}
                          disabled={guardandoEdicion || !nombreEditado.trim()}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 transition cursor-pointer"
                        >
                          {guardandoEdicion ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelarEdicion}
                          disabled={guardandoEdicion}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono text-slate-400">#{categoria.id}</span>
                        <span className="text-sm font-semibold text-slate-800 truncate">
                          {categoria.nombre}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {confirmandoEliminar ? (
                          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
                            <span className="text-xs font-medium text-rose-700">¿Eliminar?</span>
                            <button
                              type="button"
                              onClick={() => handleEliminar(categoria)}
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
                          <>
                            <button
                              type="button"
                              onClick={() => iniciarEdicion(categoria)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                cancelarEdicion();
                                setConfirmandoEliminarId(categoria.id);
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
