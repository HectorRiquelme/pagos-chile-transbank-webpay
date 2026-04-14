import { useEffect, useState } from 'react';
import { useCarrito } from '../context/CarritoContext.jsx';
import { formatearCLP } from '../components/FormatoCLP.jsx';

export default function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [categoria, setCategoria] = useState('TODAS');
  const { agregar } = useCarrito();
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    fetch('/api/productos')
      .then(r => r.json())
      .then(data => {
        setProductos(data);
        setCargando(false);
      })
      .catch(() => setCargando(false));
  }, []);

  const categorias = ['TODAS', ...new Set(productos.map(p => p.categoria))];
  const filtrados = categoria === 'TODAS' ? productos : productos.filter(p => p.categoria === categoria);

  const handleAgregar = (p) => {
    agregar(p);
    setMensaje(`${p.nombre} agregado al carrito`);
    setTimeout(() => setMensaje(''), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Ropa para el Sur de Chile</h1>
        <p className="text-gray-600 mt-2">Descubre nuestra coleccion de ropa urbana y outdoor</p>
      </div>

      {mensaje && (
        <div className="fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded shadow-lg z-50">
          {mensaje}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6 justify-center">
        {categorias.map(c => (
          <button
            key={c}
            onClick={() => setCategoria(c)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              categoria === c
                ? 'bg-gray-900 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {cargando ? (
        <p className="text-center text-gray-500">Cargando catalogo...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtrados.map(p => (
            <div key={p.id} className="bg-white rounded-lg shadow hover:shadow-xl transition overflow-hidden flex flex-col">
              <div className="h-48 bg-gray-100 overflow-hidden">
                <img
                  src={p.imagen}
                  alt={p.nombre}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-xs text-gray-500 uppercase">{p.categoria}</span>
                <h3 className="font-semibold text-gray-900 mt-1">{p.nombre}</h3>
                <p className="text-sm text-gray-600 mt-1 flex-1">{p.descripcion}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900">{formatearCLP(p.precio)}</span>
                  <button
                    onClick={() => handleAgregar(p)}
                    className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-2 rounded font-medium transition"
                  >
                    Agregar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
