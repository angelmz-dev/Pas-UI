import { useState, useEffect } from 'react';
import { getPostres } from '../services/postreService';
import { getCategorias } from '../services/categoriaService';
import { obtenerUrlContactoGeneral, obtenerUrlCotizacionPostre } from '../utils/whatsapp';
import Carrito from './Carrito';

const FILTROS_TIPO = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'estandar', etiqueta: 'Estandarizados' },
  { valor: 'personalizable', etiqueta: 'Personalizables' },
];

function TarjetaPostre({ item, onAgregar }) {
  const id = item.id ?? item.idPostre;
  const nombre = item.nombre || item.postre || 'Sin nombre';
  const descripcion =
    typeof item.descripcion === 'string' && item.descripcion.trim()
      ? item.descripcion.trim()
      : 'Elaborado artesanalmente con ingredientes seleccionados y receta tradicional.';
  const precio = item.precio ?? item.precioActual ?? 0;
  const categoriaNombre = item.categoriaNombre || item.categoria?.nombre || '';
  const esPersonalizable = Boolean(item.esPersonalizable);
  const urlImagen = typeof item.imagenUrl === 'string' ? item.imagenUrl.trim() : '';

  // Estado ligado a la URL actual: si cambia urlImagen, vuelve a intentar cargarla sin useEffect
  const [urlFallida, setUrlFallida] = useState(null);
  const mostrarImagen = Boolean(urlImagen) && urlFallida !== urlImagen;

  return (
    <article className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between group">
      <div>
        <div className="w-full h-48 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl mb-3 overflow-hidden flex items-center justify-center relative border border-amber-100/70">
          {mostrarImagen ? (
            <img
              key={urlImagen}
              src={urlImagen}
              alt={nombre}
              loading="lazy"
              onError={() => setUrlFallida(urlImagen)}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-amber-700/70 px-4 text-center select-none">
              <span className="text-4xl mb-1">🧁</span>
              <span className="text-[11px] font-medium text-amber-800/60">
                Delicias de Any
              </span>
            </div>
          )}

          {/* Badges superiores */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 pointer-events-none">
            {categoriaNombre ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-amber-800 border border-amber-100 shadow-xs">
                {categoriaNombre}
              </span>
            ) : (
              <span />
            )}

            {esPersonalizable && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-600/95 text-white shadow-xs">
                Personalizable / Bajo pedido
              </span>
            )}
          </div>
        </div>

        <h3 className="font-bold text-slate-800 text-base mb-1 group-hover:text-amber-600 transition">
          {nombre}
        </h3>
        <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
          {descripcion}
        </p>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-black text-slate-900">
            ${Number(precio).toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => onAgregar({ id, nombre, precio, esPersonalizable })}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-semibold text-xs rounded-lg transition shadow-xs cursor-pointer"
          >
            Agregar
          </button>
        </div>

        {esPersonalizable && (
          <a
            href={obtenerUrlCotizacionPostre(nombre)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.461 3.49 1.337 5.012L2 22l5.098-1.336a9.97 9.97 0 004.933 1.298h.004c5.526 0 10.023-4.496 10.023-10.023C22.058 6.496 17.562 2 12.031 2zm5.835 14.185c-.248.698-1.44 1.334-1.998 1.416-.513.076-1.161.108-1.874-.118-.434-.138-.99-.322-1.703-.63-2.996-1.293-4.952-4.316-5.102-4.515-.149-.199-1.219-1.622-1.219-3.095s.771-2.196 1.045-2.495c.274-.299.597-.374.796-.374.199 0 .398.002.573.01.184.009.431-.07.674.514.249.597.846 2.069.921 2.219.075.149.124.324.025.523-.1.199-.149.324-.299.498-.149.174-.314.389-.448.523-.149.149-.304.311-.131.61.174.299.774 1.276 1.662 2.067 1.142 1.018 2.104 1.334 2.403 1.483.299.149.473.124.647-.075.174-.199.747-.871.946-1.17.199-.299.398-.249.672-.149.274.1 1.742.821 2.041.971.299.149.498.224.573.349.075.125.075.722-.173 1.42z" />
            </svg>
            <span>Cotizar por WhatsApp</span>
          </a>
        )}
      </div>
    </article>
  );
}

export default function Menu({
  usuario,
  estaAutenticado,
  onIrLogin,
  onIrLoginDesdeCarrito,
  onIrMisPedidos,
  onIrAdmin,
  onLogout,
  carrito,
  onAgregarAlCarrito,
  onIncrementarCarrito,
  onDecrementarCarrito,
  onActualizarNotaCarrito,
  onQuitarDelCarrito,
  onVaciarCarrito,
  carritoAbiertoInicial = false,
  onConsumirCarritoInicial,
}) {
  // Estados para datos y ciclo de vida HTTP
  const [postres, setPostres] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intentoCarga, setIntentoCarga] = useState(0);

  // Estados de interfaz y filtrado
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [tipoSeleccionado, setTipoSeleccionado] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [carritoAbierto, setCarritoAbierto] = useState(() => Boolean(carritoAbiertoInicial));

  const esAdmin = estaAutenticado && usuario?.rol === 'Admin';

  // 1. Obtención asíncrona desacoplada de catálogo y categorías
  useEffect(() => {
    let activo = true;

    const cargarCatalogo = async () => {
      try {
        const [dataPostres, dataCategorias] = await Promise.all([
          getPostres(),
          getCategorias(),
        ]);
        if (!activo) return;
        setPostres(Array.isArray(dataPostres) ? dataPostres : []);
        setCategorias(Array.isArray(dataCategorias) ? dataCategorias : []);
      } catch (err) {
        if (!activo) return;
        setError(err.message || 'No se pudo conectar con el catálogo de pastelería.');
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarCatalogo();

    return () => {
      activo = false;
    };
  }, [intentoCarga]);

  const reintentarCarga = () => {
    setCargando(true);
    setError(null);
    setIntentoCarga((prev) => prev + 1);
  };

  const cerrarCarrito = () => {
    setCarritoAbierto(false);
    if (onConsumirCarritoInicial) {
      onConsumirCarritoInicial();
    }
  };

  const handleVerMisPedidosDesdeCarrito = () => {
    cerrarCarrito();
    if (onIrMisPedidos) {
      onIrMisPedidos();
    }
  };

  // 2. Opciones dinámicas de categorías ("Todos" siempre primero)
  const opcionesCategorias = [
    { id: 'todos', nombre: 'Todos' },
    ...categorias.filter((cat) => cat && typeof cat.nombre === 'string' && cat.nombre.trim()),
  ];

  // 3. Filtrado reactivo en memoria sobre la data de la API
  const categoriaActivaObj = categorias.find((cat) => cat.nombre === categoriaSeleccionada);

  const postresFiltrados = postres.filter((postre) => {
    const categoriaProducto =
      postre.categoriaNombre ||
      postre.categoria?.nombre ||
      postre.categoria ||
      '';

    const coincideCategoria =
      categoriaSeleccionada === 'Todos' ||
      (categoriaActivaObj && postre.idCategoria === categoriaActivaObj.id) ||
      categoriaProducto.toLowerCase() === categoriaSeleccionada.toLowerCase();

    const esPersonalizable = Boolean(postre.esPersonalizable);
    const coincideTipo =
      tipoSeleccionado === 'todos' ||
      (tipoSeleccionado === 'personalizable' && esPersonalizable) ||
      (tipoSeleccionado === 'estandar' && !esPersonalizable);

    const nombreProducto = postre.nombre || postre.Nombre || '';
    const descripcionProducto = postre.descripcion || '';
    const termino = busqueda.trim().toLowerCase();
    const coincideBusqueda =
      !termino ||
      nombreProducto.toLowerCase().includes(termino) ||
      descripcionProducto.toLowerCase().includes(termino);

    return coincideCategoria && coincideTipo && coincideBusqueda;
  });

  const totalItemsCarrito = carrito.reduce((total, item) => total + item.cantidad, 0);
  const hayFiltrosActivos =
    categoriaSeleccionada !== 'Todos' ||
    tipoSeleccionado !== 'todos' ||
    busqueda.trim() !== '';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar Superior */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xl sm:text-2xl font-black bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent">
              Delicias de Any
            </span>
          </div>

          {/* Barra de Búsqueda (Escritorio) */}
          <div className="flex-1 max-w-md hidden sm:block">
            <input
              type="text"
              placeholder="Buscar pasteles, tartas, sabores..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-4 pr-4 py-1.5 text-sm bg-slate-100 border border-transparent rounded-full focus:bg-white focus:border-amber-500 focus:outline-none transition"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {estaAutenticado && usuario?.correo && (
              <span className="text-sm font-medium text-slate-600 hidden xl:inline">
                Hola, {usuario.correo}
              </span>
            )}

            {estaAutenticado && (
              <button
                type="button"
                onClick={onIrMisPedidos}
                className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                Mis Pedidos
              </button>
            )}

            {esAdmin && (
              <button
                type="button"
                onClick={onIrAdmin}
                className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-amber-100 text-amber-800 hover:bg-amber-200 transition cursor-pointer"
              >
                Panel Admin
              </button>
            )}

            {/* Botón Carrito */}
            <button
              type="button"
              onClick={() => setCarritoAbierto(true)}
              className="relative p-2 text-slate-700 hover:text-amber-600 transition cursor-pointer"
              aria-label="Ver Carrito"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItemsCarrito > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-amber-600 rounded-full">
                  {totalItemsCarrito}
                </span>
              )}
            </button>

            {estaAutenticado ? (
              <button
                type="button"
                onClick={onLogout}
                className="text-xs sm:text-sm font-medium text-slate-500 hover:text-rose-600 transition cursor-pointer"
              >
                Cerrar Sesión
              </button>
            ) : (
              <button
                type="button"
                onClick={onIrLogin}
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>

        {/* Barra de Búsqueda (Móvil) */}
        <div className="sm:hidden px-4 pb-3">
          <input
            type="text"
            placeholder="Buscar pasteles, tartas, sabores..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-4 pr-4 py-2 text-sm bg-slate-100 border border-transparent rounded-full focus:bg-white focus:border-amber-500 focus:outline-none transition"
          />
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Banner discreto de cotización personalizada por WhatsApp */}
        <section className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-emerald-50 border border-amber-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-800">
              ¿Buscas un pastel personalizado para tu evento?
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Explora nuestro catálogo artesanal o escríbenos directamente para cotizar diseños, sabores y tamaños a medida.
            </p>
          </div>
          <a
            href={obtenerUrlContactoGeneral()}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition shadow-xs"
          >
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.461 3.49 1.337 5.012L2 22l5.098-1.336a9.97 9.97 0 004.933 1.298h.004c5.526 0 10.023-4.496 10.023-10.023C22.058 6.496 17.562 2 12.031 2zm5.835 14.185c-.248.698-1.44 1.334-1.998 1.416-.513.076-1.161.108-1.874-.118-.434-.138-.99-.322-1.703-.63-2.996-1.293-4.952-4.316-5.102-4.515-.149-.199-1.219-1.622-1.219-3.095s.771-2.196 1.045-2.495c.274-.299.597-.374.796-.374.199 0 .398.002.573.01.184.009.431-.07.674.514.249.597.846 2.069.921 2.219.075.149.124.324.025.523-.1.199-.149.324-.299.498-.149.174-.314.389-.448.523-.149.149-.304.311-.131.61.174.299.774 1.276 1.662 2.067 1.142 1.018 2.104 1.334 2.403 1.483.299.149.473.124.647-.075.174-.199.747-.871.946-1.17.199-.299.398-.249.672-.149.274.1 1.742.821 2.041.971.299.149.498.224.573.349.075.125.075.722-.173 1.42z" />
            </svg>
            <span>Cotizar por WhatsApp</span>
          </a>
        </section>

        {/* Controles de Filtros: Categorías + Tipo */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
          {/* Filtros por Categoría */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {opcionesCategorias.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaSeleccionada(cat.nombre)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap cursor-pointer ${
                  categoriaSeleccionada === cat.nombre
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.nombre}
              </button>
            ))}
          </div>

          {/* Filtro rápido por Tipo */}
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl p-1 self-start shrink-0">
            {FILTROS_TIPO.map((filtro) => (
              <button
                key={filtro.valor}
                type="button"
                onClick={() => setTipoSeleccionado(filtro.valor)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tipoSeleccionado === filtro.valor
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filtro.etiqueta}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Estado de Carga (Skeleton con Tailwind) */}
        {cargando && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs animate-pulse flex flex-col justify-between h-84">
                <div className="w-full h-48 bg-slate-200 rounded-xl mb-3"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2 mb-4"></div>
                <div className="h-9 bg-slate-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        )}

        {/* 2. Estado de Error Controlado */}
        {error && !cargando && (
          <div className="max-w-md mx-auto my-12 p-6 bg-white border border-rose-200 rounded-2xl shadow-xs text-center">
            <div className="w-12 h-12 mx-auto mb-3 text-rose-500 bg-rose-50 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">Error de Comunicación</h3>
            <p className="text-sm text-slate-500 mb-4">{error}</p>
            <button
              type="button"
              onClick={reintentarCarga}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
            >
              Reintentar Conexión
            </button>
          </div>
        )}

        {/* 3. Catálogo Renderizado o Estado Vacío */}
        {!cargando && !error && (
          postresFiltrados.length === 0 ? (
            <div className="max-w-md mx-auto my-12 p-8 bg-white border border-slate-200 rounded-2xl shadow-xs text-center">
              <div className="text-4xl mb-3 select-none">🍰</div>
              <h3 className="text-base font-bold text-slate-800 mb-1">
                {hayFiltrosActivos
                  ? 'No encontramos postres con ese filtro'
                  : 'El catálogo está vacío por el momento'}
              </h3>
              <p className="text-sm text-slate-500 mb-4">
                {hayFiltrosActivos
                  ? 'Prueba con otro término de búsqueda o selecciona otra categoría o tipo.'
                  : 'Vuelve más tarde para descubrir nuestras delicias recién horneadas.'}
              </p>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaSeleccionada('Todos');
                    setTipoSeleccionado('todos');
                    setBusqueda('');
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {postresFiltrados.map((item) => (
                <TarjetaPostre
                  key={item.id ?? item.idPostre}
                  item={item}
                  onAgregar={onAgregarAlCarrito}
                />
              ))}
            </div>
          )
        )}
      </main>

      {/* Panel Lateral del Carrito */}
      {carritoAbierto && (
        <Carrito
          carrito={carrito}
          estaAutenticado={estaAutenticado}
          onIrLogin={onIrLoginDesdeCarrito}
          onVerMisPedidos={handleVerMisPedidosDesdeCarrito}
          onIncrementar={onIncrementarCarrito}
          onDecrementar={onDecrementarCarrito}
          onActualizarNota={onActualizarNotaCarrito}
          onQuitar={onQuitarDelCarrito}
          onVaciar={onVaciarCarrito}
          onClose={cerrarCarrito}
        />
      )}
    </div>
  );
}
