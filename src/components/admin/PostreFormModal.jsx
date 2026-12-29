import { useState, useEffect, useCallback } from 'react';

export default function PostreFormModal({
  postre,
  categorias,
  guardando,
  errorServidor,
  onGuardar,
  onClose,
}) {
  const esEdicion = Boolean(postre);
  const sinCategorias = !Array.isArray(categorias) || categorias.length === 0;

  const [nombre, setNombre] = useState(() => postre?.nombre || '');
  const [descripcion, setDescripcion] = useState(() => postre?.descripcion || '');
  const [precio, setPrecio] = useState(() =>
    postre?.precio !== undefined && postre?.precio !== null ? String(postre.precio) : ''
  );
  const [idCategoria, setIdCategoria] = useState(() => {
    if (postre?.idCategoria !== undefined && postre?.idCategoria !== null) {
      return String(postre.idCategoria);
    }
    return categorias?.[0]?.id !== undefined ? String(categorias[0].id) : '';
  });
  const [imagenUrl, setImagenUrl] = useState(() => postre?.imagenUrl || '');
  const [esPersonalizable, setEsPersonalizable] = useState(() =>
    Boolean(postre?.esPersonalizable)
  );
  const [activo, setActivo] = useState(() => (postre ? Boolean(postre.activo) : true));
  const [errorLocal, setErrorLocal] = useState('');

  // Estado ligado a la URL actual: si el usuario corrige imagenUrl, reintenta cargarla automáticamente
  const urlPreview = imagenUrl.trim();
  const [urlPreviewFallida, setUrlPreviewFallida] = useState(null);
  const mostrarPreview = Boolean(urlPreview) && urlPreviewFallida !== urlPreview;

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (guardando || sinCategorias) return;

    const nombreLimpio = nombre.trim();
    const precioNumero = Number(precio);
    const idCategoriaNumero = Number(idCategoria);

    if (!nombreLimpio) {
      setErrorLocal('Ingresa el nombre del postre.');
      return;
    }

    if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
      setErrorLocal('Ingresa un precio válido mayor a 0.');
      return;
    }

    if (!Number.isFinite(idCategoriaNumero) || idCategoriaNumero <= 0) {
      setErrorLocal('Selecciona una categoría válida.');
      return;
    }

    setErrorLocal('');

    onGuardar({
      nombre: nombreLimpio,
      descripcion: descripcion.trim() || null,
      precio: precioNumero,
      imagenUrl: imagenUrl.trim() || null,
      esPersonalizable: Boolean(esPersonalizable),
      activo: Boolean(activo),
      idCategoria: idCategoriaNumero,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={esEdicion ? 'Editar postre' : 'Nuevo postre'}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {esEdicion ? `Editar Postre #${postre.id}` : 'Nuevo Postre'}
          </h2>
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

        {/* Cuerpo del Formulario */}
        <form id="postre-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {sinCategorias && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              <p className="font-semibold mb-0.5">No hay categorías disponibles</p>
              <p>
                Debes crear al menos una categoría en la pestaña <strong>Categorías</strong> antes de guardar un postre.
              </p>
            </div>
          )}

          {(errorLocal || errorServidor) && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {errorLocal || errorServidor}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nombre */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nombre *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Pastel de Tres Leches con Frutos Rojos"
                disabled={guardando}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              />
            </div>

            {/* Precio */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Precio (MXN) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="250.00"
                disabled={guardando}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              />
            </div>

            {/* Categoría */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Categoría *
              </label>
              <select
                value={idCategoria}
                onChange={(e) => setIdCategoria(e.target.value)}
                disabled={guardando || sinCategorias}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
              >
                {sinCategorias ? (
                  <option value="">Sin categorías registradas</option>
                ) : (
                  categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Descripción */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Descripción
              </label>
              <textarea
                rows="3"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe sabor, relleno, tamaño o porciones recomendadas..."
                disabled={guardando}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60 resize-none"
              />
            </div>

            {/* URL de imagen + Vista Previa en vivo */}
            <div className="sm:col-span-2 space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  URL de Imagen
                </label>
                <input
                  type="url"
                  value={imagenUrl}
                  onChange={(e) => setImagenUrl(e.target.value)}
                  placeholder="https://ejemplo.com/pastel.jpg"
                  disabled={guardando}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none transition disabled:opacity-60"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-500 mb-2">Vista previa</p>
                <div className="w-full h-40 rounded-lg overflow-hidden bg-amber-50/70 border border-slate-200/70 flex items-center justify-center">
                  {mostrarPreview ? (
                    <img
                      key={urlPreview}
                      src={urlPreview}
                      alt="Vista previa del postre"
                      onError={() => setUrlPreviewFallida(urlPreview)}
                      className="w-full h-full object-cover"
                    />
                  ) : urlPreview ? (
                    <div className="text-center px-4">
                      <p className="text-xs font-semibold text-rose-600">
                        No se pudo cargar la imagen desde esta URL
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Verifica que el enlace sea público y apunte directamente a una imagen.
                      </p>
                    </div>
                  ) : (
                    <div className="text-center px-4 text-slate-400">
                      <span className="text-3xl block mb-1 select-none">🧁</span>
                      <span className="text-xs">
                        Sin URL configurada (se usará el respaldo visual del catálogo).
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={esPersonalizable}
                  onChange={(e) => setEsPersonalizable(e.target.checked)}
                  disabled={guardando}
                  className="mt-0.5 w-4 h-4 accent-amber-600 rounded cursor-pointer"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Es personalizable
                  </span>
                  <span className="block text-xs text-slate-500">
                    Muestra etiqueta de bajo pedido y botón de cotización por WhatsApp.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => setActivo(e.target.checked)}
                  disabled={guardando}
                  className="mt-0.5 w-4 h-4 accent-amber-600 rounded cursor-pointer"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Activo en catálogo
                  </span>
                  <span className="block text-xs text-slate-500">
                    Si está desactivado, no aparecerá a clientes ni podrá pagarse.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </form>

        {/* Pie del Modal */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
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
            form="postre-form"
            disabled={guardando || sinCategorias}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-xs cursor-pointer"
          >
            {guardando
              ? 'Guardando...'
              : esEdicion
                ? 'Guardar Cambios'
                : 'Crear Postre'}
          </button>
        </div>
      </div>
    </div>
  );
}
