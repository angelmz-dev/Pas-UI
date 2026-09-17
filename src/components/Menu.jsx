import { useState, useEffect } from 'react';
import Carrito from './Carrito';

function Menu({ token, rol, onLogout }) {
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [idCategorias, setIdCategorias] = useState('');
  
  // 🛒 NUEVO ESTADO: La memoria de nuestro carrito
  const [carrito, setCarrito] = useState([]);

  const cargarProductos = async () => {
    try {
      const response = await fetch('https://localhost:7061/api/Postres');
      if (response.ok) {
        const data = await response.json();
        setProductos(data);
      }
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  //Lógica para agregar una categoría a la Base de datos
  const cargarCategorias = async () => {
    try{
      const response = await fetch('https://localhost:7061/api/categorias');
      if(response.ok){
        const data = await response.json();
        setCategorias(data);
      }
    }catch(error){
      console.error("Error al cargar las categorias:", error);
    }
  };

  useEffect(() => {
    cargarProductos();
    cargarCategorias();
  }, []);

  const handleCrearProducto = async (e) => {
    e.preventDefault();
    setMensaje('');
    if (!nombre || !precio ||!idCategorias) return setMensaje('⚠️ Llena todos los campos.');

    try {
      const response = await fetch('https://localhost:7061/api/Postres', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          postre:nombre,
          precioActual: parseFloat(precio),
          idCategoria: parseInt(idCategorias)
        })
      });

      if (response.ok) {
        setMensaje('✅ ¡Postre creado!');
        setNombre('');
        setPrecio('');
        setIdCategorias('');
        cargarProductos();
      } else {
        setMensaje('❌ Error al crear.');
      }
    } catch (error) {
      setMensaje('❌ Error de conexión.');
    }
  };

  

  // 🛒 LÓGICA DEL CARRITO: Agregar un producto
  const agregarAlCarrito = (producto) => {
    // 1. Buscamos si el postre ya está en el carrito
    const itemExistente = carrito.find(item => item.id === producto.id);
    
    if (itemExistente) {
      // Si ya existe, solo le sumamos 1 a la cantidad
      const nuevoCarrito = carrito.map(item => 
        item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
      );
      setCarrito(nuevoCarrito);
    } else {
      // Si no existe, lo metemos por primera vez con cantidad = 1
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  // 🛒 LÓGICA DEL CARRITO: Quitar un producto
  const quitarDelCarrito = (id) => {
    // Filtramos el carrito dejando solo los que NO tengan este id
    setCarrito(carrito.filter(item => item.id !== id));
  };

  // 🛒 LÓGICA DEL CARRITO: Calcular el Total (Matemáticas automáticas)
  const totalCarrito = carrito.reduce((total, item) => total + (item.precioActual * item.cantidad), 0);

  // 🛒 LÓGICA DEL CARRITO: Enviar a la Base de Datos (Pagar)
  const pagarCarrito = async () => {
    if (carrito.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    // 1. Transformamos nuestro carrito de React al formato DTO que C# espera
    // OJO: Asegúrate de que tu postre tenga la propiedad 'id' o 'idPostre' según tu backend.
    const ticketDto = carrito.map(item => ({
      idPostre: item.IdPostre || item.id, // Enviamos el ID correcto
      cantidad: item.cantidad
    }));

    try {
      const response = await fetch('https://localhost:7061/api/ventas/pagar', { // 🚨 Revisa tu puerto
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Entregamos nuestro Gafete VIP
        },
        body: JSON.stringify(ticketDto)
      });

      if (response.ok) {
        const resultado = await response.json();
        // 2. Si todo sale bien, vaciamos el carrito y mostramos el éxito
        setCarrito([]); 
        alert(`✅ ¡Compra exitosa! Total cobrado: $${resultado.totalCobrado}. Tu número de ticket es: ${resultado.idTicket}`);
      } else {
        const errorText = await response.text();
        alert(`❌ Error al procesar el pago: ${errorText}`);
      }
    } catch (error) {
      console.error("Error en la transacción:", error);
      alert('❌ Error de conexión con el servidor.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-black p-8 font-sans">
      
      {/* Barra superior */}
      <div className="flex justify-between items-center mb-8 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-lg">
        <h1 className="text-3xl font-bold text-white tracking-wider">🍰 DeliciasAny</h1>
        <button onClick={onLogout} className="px-6 py-2 bg-red-900/80 hover:bg-red-800 text-white rounded-xl border border-red-500/30 transition shadow-md">
          Cerrar Sesión
        </button>
      </div>

      {/* Cambiamos a 4 columnas: 1 Formulario, 2 Menú, 1 Carrito */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {rol === 'Admin' && (
          <div className="lg:col-span-1 h-fit bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-xl">
          <h2 className="text-lg font-bold text-yellow-400 mb-4 border-b border-white/20 pb-2">✨ Nuevo Postre</h2>
          <form onSubmit={handleCrearProducto} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-300 mb-1">Nombre</label>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-yellow-400" />
            </div>
            <div>
              <label className="block text-xs text-gray-300 mb-1">Precio ($)</label>
              <input type="number" step="0.01" value={precio} onChange={(e) => setPrecio(e.target.value)} className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-yellow-400" />
            </div>
            
            <div>
              <label className="block text-xs text-gray-300 mb-1">Categoría</label>
              <select 
                value={categorias.idCategoria} 
                onChange={(e) => setIdCategorias(e.target.value)}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-yellow-400 appearance-none"
              >
                <option value="">Selecciona una categoría...</option>
                {categorias.map((cat) => (
                  <option key={cat.idCategoria} value={cat.idCategoria} className="bg-amber-900 text-white">
                    {cat.nombreCategoria}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="w-full py-2 mt-2 rounded-xl font-bold text-black bg-yellow-400 hover:bg-yellow-300 transition text-sm">
              Agregar a BD
            </button>
            {mensaje && <p className="mt-2 text-center text-xs text-white">{mensaje}</p>}
          </form>
        </div>
        )}
        {/* COLUMNA 1: Formulario para crear postres */}
        

        {/* COLUMNAS 2 y 3: El Menú */}
        <div className={rol === 'Admin' ? "lg:col-span-2" : "lg:col-span-3"}>
          <h2 className="text-2xl font-bold text-white mb-4">Nuestro Menú</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {productos.map((producto) => (
              <div key={producto.idPostre} className="bg-white/5 backdrop-blur-sm p-5 rounded-2xl border border-white/10 hover:border-yellow-400/50 transition-all flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{producto.postre}</h3>
                  <span className="text-xl font-bold text-yellow-400 block my-2">${producto.precioActual}</span>
                </div>
                {/* 🛒 Botón para agregar al carrito */}
                <button 
                  onClick={() => agregarAlCarrito(producto)}
                  className="w-full mt-2 py-2 border border-yellow-400 text-yellow-400 font-bold rounded-lg hover:bg-yellow-400 hover:text-black transition"
                >
                  + Agregar
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* COLUMNA 4: El Carrito de Compras (¡AHORA ES UN COMPONENTE LIMPIO!) */}
        <div className="lg:col-span-1">
          <Carrito 
            carrito={carrito} 
            quitarDelCarrito={quitarDelCarrito} 
            totalCarrito={totalCarrito} 
            pagarCarrito={pagarCarrito}
          />
        </div>

      </div>
    </div>
  );
}

export default Menu;