import React, { useState, useEffect } from 'react';
import { getPostres } from '../services/postreService';
import Carrito from './Carrito';


export default function Menu({ onLogout, usuario }) {
  // Estados para datos y ciclo de vida HTTP
  const [postres, setPostres] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Estados de interfaz y filtrado existentes
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // 1. Obtención asíncrona desacoplada
  const cargarCatalogo = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await getPostres();
      setPostres(Array.isArray(data) ? data : []);
    } catch (err) {
      const mensaje =
        err.response?.data?.Message ||
        err.response?.data?.detalle ||
        'No se pudo conectar con el catálogo de pastelería.';
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCatalogo();
  }, []);

  // 2. Lógica del Carrito
  const agregarAlCarrito = (producto) => {
    setCarrito((prevCarrito) => {
      const itemExistente = prevCarrito.find((item) => (item.id || item.idPostre) === (producto.id || producto.idPostre));
      if (itemExistente) {
        return prevCarrito.map((item) =>
          (item.id || item.idPostre) === (producto.id || producto.idPostre)
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prevCarrito, { ...producto, cantidad: 1 }];
    });
  };

  // 3. Filtrado reactivo en memoria sobre la data de la API
  const postresFiltrados = postres.filter((postre) => {
  // 1. Coincidencia por categoría
  const categoriaProducto =
    postre.categoriaNombre ||
    postre.categoria?.nombre ||
    postre.categoria ||
    '';

  const coincideCategoria =
    categoriaSeleccionada === 'Todos' ||
    categoriaProducto.toLowerCase() === categoriaSeleccionada.toLowerCase();

  // 2. Coincidencia por término de búsqueda
  const nombreProducto = postre.nombre || postre.Nombre || '';
  const coincideBusqueda = nombreProducto
    .toLowerCase()
    .includes(busqueda.toLowerCase());

  return coincideCategoria && coincideBusqueda;
});

  const totalItemsCarrito = carrito.reduce((total, item) => total + item.cantidad, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar Superior */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent">
              Delicias de Ani
            </span>
          </div>

          {/* Barra de Búsqueda */}
          <div className="flex-1 max-w-md hidden sm:block">
            <input
              type="text"
              placeholder="Buscar pasteles, tartas..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-4 pr-4 py-1.5 text-sm bg-slate-100 border border-transparent rounded-full focus:bg-white focus:border-amber-500 focus:outline-none transition"
            />
          </div>

          <div className="flex items-center gap-4">
            {usuario && (
              <span className="text-sm font-medium text-slate-600 hidden md:inline">
                Hola, {usuario.nombre || usuario.correo}
              </span>
            )}

            {/* Botón Carrito */}
            <button
              onClick={() => setCarritoAbierto(true)}
              className="relative p-2 text-slate-700 hover:text-amber-600 transition"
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

            {onLogout && (
              <button
                onClick={onLogout}
                className="text-sm font-medium text-slate-500 hover:text-rose-600 transition"
              >
                Cerrar Sesión
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros por Categoría */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
          {['Todos', 'Pasteles', 'Tartas', 'Galletas', 'Individuales'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoriaSeleccionada(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap ${
                categoriaSeleccionada === cat
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 1. Estado de Carga (Skeleton con Tailwind) */}
        {cargando && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm animate-pulse flex flex-col justify-between h-80">
                <div className="w-full h-44 bg-slate-200 rounded-xl mb-3"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2 mb-4"></div>
                <div className="h-9 bg-slate-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        )}

        {/* 2. Estado de Error Controlado */}
        {error && !cargando && (
          <div className="max-w-md mx-auto my-12 p-6 bg-white border border-rose-200 rounded-2xl shadow-sm text-center">
            <div className="w-12 h-12 mx-auto mb-3 text-rose-500 bg-rose-50 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">Error de Comunicación</h3>
            <p className="text-sm text-slate-500 mb-4">{error}</p>
            <button
              onClick={cargarCatalogo}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition"
            >
              Reintentar Conexión
            </button>
          </div>
        )}

        {/* 3. Catálogo Renderizado */}
        {!cargando && !error && (
          <>
            {postresFiltrados.map((item) => {
  const id = item.id || item.idPostre;
  const nombre = item.nombre || item.postre || 'Sin nombre';
  const precio = item.precio ?? item.precioActual ?? 0;

  return (
    <div
      key={id}
      className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
    >
      <div>
        <div className="w-full h-44 bg-amber-50 rounded-xl mb-3 overflow-hidden flex items-center justify-center">
          <span className="text-4xl select-none">🧁</span>
        </div>
        <h3 className="font-bold text-slate-800 text-base mb-1 group-hover:text-amber-600 transition">
          {nombre}
        </h3>
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">
          Elaborado artesanalmente con la receta tradicional.
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <span className="text-lg font-black text-slate-800">
          ${Number(precio).toFixed(2)}
        </span>
        <button
          onClick={() => agregarAlCarrito({ id, nombre, precio })}
          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-medium text-xs rounded-lg transition shadow-sm"
        >
          Agregar
        </button>
      </div>
    </div>
  );
})}  
          </>
        )}
      </main>

      {/* Modal del Carrito */}
      {carritoAbierto && (
        <Carrito
          carrito={carrito}
          setCarrito={setCarrito}
          onClose={() => setCarritoAbierto(false)}
        />
      )}
    </div>
  );
};