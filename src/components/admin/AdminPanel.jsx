import { useState } from 'react';
import PedidosAdmin from './PedidosAdmin';
import PostresAdmin from './PostresAdmin';
import CategoriasAdmin from './CategoriasAdmin';

const PESTANAS = [
  { id: 'pedidos', etiqueta: 'Pedidos' },
  { id: 'postres', etiqueta: 'Postres' },
  { id: 'categorias', etiqueta: 'Categorías' },
];

export default function AdminPanel({ usuario, onVolverTienda, onLogout }) {
  const [pestanaActiva, setPestanaActiva] = useState('pedidos');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar Administrativo */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xl sm:text-2xl font-black bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent truncate">
              Delicias de Any
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
              Panel Admin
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
              onClick={onVolverTienda}
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
              <span>Volver a la tienda</span>
            </button>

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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Encabezado y Pestañas */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {pestanaActiva === 'pedidos'
                ? 'Agenda de Pedidos y Producción'
                : 'Administración de Catálogo'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {pestanaActiva === 'pedidos'
                ? 'Controla entregas programadas, estados de producción, anticipos y pedidos omnicanal.'
                : 'Gestiona los postres, su disponibilidad y las categorías visibles en la tienda.'}
            </p>
          </div>

          <nav
            className="inline-flex bg-white border border-slate-200 rounded-xl p-1 self-start sm:self-auto"
            aria-label="Secciones del panel administrativo"
          >
            {PESTANAS.map((pestana) => (
              <button
                key={pestana.id}
                type="button"
                onClick={() => setPestanaActiva(pestana.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  pestanaActiva === pestana.id
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pestana.etiqueta}
              </button>
            ))}
          </nav>
        </div>

        {/* Vista activa */}
        {pestanaActiva === 'pedidos' && <PedidosAdmin />}
        {pestanaActiva === 'postres' && <PostresAdmin />}
        {pestanaActiva === 'categorias' && <CategoriasAdmin />}
      </main>
    </div>
  );
}
