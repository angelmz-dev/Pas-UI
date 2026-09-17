// src/components/Carrito.jsx

function Carrito({ carrito, quitarDelCarrito, totalCarrito, pagarCarrito }) {
  return (
    <div className="h-fit bg-black/40 backdrop-blur-md p-6 rounded-3xl border border-yellow-400/30 shadow-2xl sticky top-8">
      
      <div className="flex justify-between items-center border-b border-white/20 pb-3 mb-4">
        <h2 className="text-xl font-bold text-yellow-400">🛒 Tu Carrito</h2>
        <span className="bg-yellow-400 text-black font-bold px-2 py-1 rounded-full text-xs">
          {carrito.length}
        </span>
      </div>

      {carrito.length === 0 ? (
        <p className="text-gray-400 text-sm italic text-center py-4">Tu carrito está vacío.</p>
      ) : (
        <div className="space-y-4">
          {carrito.map((item) => (
            <div key={item.id} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
              <div>
                <p className="text-white font-semibold text-sm">{item.nombre}</p>
                <p className="text-yellow-400 text-xs">${item.precio} x {item.cantidad}</p>
              </div>
              <button 
                onClick={() => quitarDelCarrito(item.id)}
                className="text-red-400 hover:text-red-300 font-bold text-xl px-2 cursor-pointer"
                title="Quitar producto"
              >
                ×
              </button>
            </div>
          ))}
          
          <div className="pt-4 border-t border-white/20">
            <div className="flex justify-between items-center mb-4">
              <span className="text-white font-bold">Total:</span>
              <span className="text-2xl font-bold text-yellow-400">${totalCarrito.toFixed(2)}</span>
            </div>
            <button 
              onClick={pagarCarrito} // 👈 ¡EJECUTAMOS LA MAGIA AQUÍ!
              className="w-full py-3 rounded-xl font-bold text-black bg-gradient-to-r from-yellow-500 to-yellow-300 hover:opacity-90 transition shadow-lg cursor-pointer">
              Pagar Ahora
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Carrito;