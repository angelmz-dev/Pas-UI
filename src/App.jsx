import { useState, useEffect, useCallback } from 'react';
import Login from './components/Login';
import Menu from './components/Menu';
import MisPedidos from './components/MisPedidos';
import AdminPanel from './components/admin/AdminPanel';
import { AUTH_UNAUTHORIZED_EVENT, limpiarSesionAlmacenada } from './services/api';

function App() {
  // 1. MEMORIA INICIAL: Recupera la sesión guardada si existe
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [correo, setCorreo] = useState(() => localStorage.getItem('correo') || '');
  const [rol, setRol] = useState(() => localStorage.getItem('rol') || '');

  // 2. NAVEGACIÓN POR ESTADO DE VISTA ('catalogo' | 'login' | 'mis-pedidos' | 'admin')
  const [vista, setVista] = useState('catalogo');
  const [versionCatalogo, setVersionCatalogo] = useState(0);

  // 3. CARRITO ELEVADO PARA CONSERVARLO ENTRE CAMBIOS DE VISTA (visitante -> login -> catálogo)
  const [carrito, setCarrito] = useState([]);
  const [abrirCarritoAlVolver, setAbrirCarritoAlVolver] = useState(false);

  const estaAutenticado = Boolean(token);
  const esAdmin = estaAutenticado && rol === 'Admin';
  const usuario = estaAutenticado ? { correo, rol } : null;

  // Protección de vistas privadas
  const vistaActual =
    (vista === 'admin' && !esAdmin) || (vista === 'mis-pedidos' && !estaAutenticado)
      ? 'catalogo'
      : vista;

  // 4. ACCIONES DE SESIÓN
  const handleLogin = ({ token: nuevoToken, correo: correoUsuario = '', rol: rolUsuario = '' }) => {
    setToken(nuevoToken);
    setCorreo(correoUsuario);
    setRol(rolUsuario);
    localStorage.setItem('token', nuevoToken);
    localStorage.setItem('correo', correoUsuario);
    localStorage.setItem('rol', rolUsuario);
    setVista('catalogo');
  };

  const handleLogout = useCallback(() => {
    setToken('');
    setCorreo('');
    setRol('');
    limpiarSesionAlmacenada();
    setAbrirCarritoAlVolver(false);
    setVista('catalogo');
  }, []);

  // 5. ESCUCHA GLOBAL DE EXPIRACIÓN DE SESIÓN (401 en endpoints protegidos)
  useEffect(() => {
    const manejarSesionExpirada = () => {
      handleLogout();
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, manejarSesionExpirada);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, manejarSesionExpirada);
    };
  }, [handleLogout]);

  // 6. ACCIONES DE NAVEGACIÓN
  const irALogin = (desdeCarrito = false) => {
    setAbrirCarritoAlVolver(Boolean(desdeCarrito));
    setVista('login');
  };

  const volverAlCatalogoDesdeLogin = () => {
    setAbrirCarritoAlVolver(false);
    setVista('catalogo');
  };

  const irAMisPedidos = () => {
    if (estaAutenticado) {
      setAbrirCarritoAlVolver(false);
      setVista('mis-pedidos');
    }
  };

  const volverAlCatalogoDesdeMisPedidos = () => {
    setVista('catalogo');
  };

  const irAAdmin = () => {
    if (esAdmin) {
      setAbrirCarritoAlVolver(false);
      setVista('admin');
    }
  };

  const volverAlCatalogoDesdeAdmin = () => {
    setVersionCatalogo((prev) => prev + 1);
    setVista('catalogo');
  };

  // 7. LÓGICA DEL CARRITO (incluyendo notasPersonalizacion por producto)
  const agregarAlCarrito = (producto) => {
    setCarrito((prevCarrito) => {
      const itemExistente = prevCarrito.find((item) => item.id === producto.id);
      if (itemExistente) {
        return prevCarrito.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [
        ...prevCarrito,
        {
          ...producto,
          esPersonalizable: Boolean(producto.esPersonalizable),
          notasPersonalizacion: '',
          cantidad: 1,
        },
      ];
    });
  };

  const incrementarCantidad = (id) => {
    setCarrito((prevCarrito) =>
      prevCarrito.map((item) =>
        item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item
      )
    );
  };

  const decrementarCantidad = (id) => {
    setCarrito((prevCarrito) =>
      prevCarrito
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const actualizarNotaCarrito = (id, nota) => {
    setCarrito((prevCarrito) =>
      prevCarrito.map((item) =>
        item.id === id ? { ...item, notasPersonalizacion: nota } : item
      )
    );
  };

  const quitarDelCarrito = (id) => {
    setCarrito((prevCarrito) => prevCarrito.filter((item) => item.id !== id));
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  if (vistaActual === 'login') {
    return (
      <Login
        onLogin={handleLogin}
        onVolverCatalogo={volverAlCatalogoDesdeLogin}
      />
    );
  }

  if (vistaActual === 'mis-pedidos') {
    return (
      <MisPedidos
        usuario={usuario}
        esAdmin={esAdmin}
        onVolverCatalogo={volverAlCatalogoDesdeMisPedidos}
        onIrAdmin={irAAdmin}
        onLogout={handleLogout}
      />
    );
  }

  if (vistaActual === 'admin') {
    return (
      <AdminPanel
        usuario={usuario}
        onVolverTienda={volverAlCatalogoDesdeAdmin}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <Menu
      key={versionCatalogo}
      usuario={usuario}
      estaAutenticado={estaAutenticado}
      onIrLogin={() => irALogin(false)}
      onIrLoginDesdeCarrito={() => irALogin(true)}
      onIrMisPedidos={irAMisPedidos}
      onIrAdmin={irAAdmin}
      onLogout={handleLogout}
      carrito={carrito}
      onAgregarAlCarrito={agregarAlCarrito}
      onIncrementarCarrito={incrementarCantidad}
      onDecrementarCarrito={decrementarCantidad}
      onActualizarNotaCarrito={actualizarNotaCarrito}
      onQuitarDelCarrito={quitarDelCarrito}
      onVaciarCarrito={vaciarCarrito}
      carritoAbiertoInicial={abrirCarritoAlVolver}
      onConsumirCarritoInicial={() => setAbrirCarritoAlVolver(false)}
    />
  );
}

export default App;
