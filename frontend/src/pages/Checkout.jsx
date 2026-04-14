import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useCarrito } from '../context/CarritoContext.jsx';
import { formatearCLP } from '../components/FormatoCLP.jsx';

export default function Checkout() {
  const { items, cambiarCantidad, quitar, total } = useCarrito();
  const navigate = useNavigate();
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  const handlePagar = async () => {
    if (items.length === 0) return;
    setProcesando(true);
    setError('');

    try {
      const res = await fetch('/api/webpay/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monto: total,
          items: items.map(i => ({
            id: i.id,
            nombre: i.nombre,
            precio: i.precio,
            cantidad: i.cantidad
          })),
          urlRetorno: window.location.origin + '/retorno',
          sessionId: 'SESS-' + Date.now()
        })
      });

      if (!res.ok) throw new Error('Error al iniciar transaccion');
      const data = await res.json();

      // Guardar token para restaurar carrito si rechazan
      sessionStorage.setItem('webpay_token_actual', data.token);

      // Simular redireccion tipo Transbank con token_ws
      navigate(`/webpay-mock?token_ws=${data.token}`);
    } catch (err) {
      setError(err.message);
      setProcesando(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-800">Tu carrito esta vacio</h1>
        <p className="text-gray-600 mt-2">Agrega algunos productos antes de continuar.</p>
        <Link to="/" className="inline-block mt-6 bg-gray-900 text-white px-6 py-3 rounded hover:bg-gray-700">
          Ir al catalogo
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Resumen de compra</h1>

      <div className="bg-white rounded-lg shadow divide-y">
        {items.map(i => (
          <div key={i.id} className="p-4 flex items-center gap-4">
            <img src={i.imagen} alt={i.nombre} className="w-20 h-20 object-cover rounded bg-gray-100" onError={(e) => e.target.style.display = 'none'} />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{i.nombre}</h3>
              <p className="text-sm text-gray-600">{formatearCLP(i.precio)} c/u</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => cambiarCantidad(i.id, i.cantidad - 1)} className="w-8 h-8 rounded border hover:bg-gray-100">-</button>
              <span className="w-8 text-center font-medium">{i.cantidad}</span>
              <button onClick={() => cambiarCantidad(i.id, i.cantidad + 1)} className="w-8 h-8 rounded border hover:bg-gray-100">+</button>
            </div>
            <div className="w-28 text-right font-bold text-gray-900">
              {formatearCLP(i.precio * i.cantidad)}
            </div>
            <button onClick={() => quitar(i.id)} className="text-red-600 hover:text-red-800 text-sm">Quitar</button>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <div className="flex justify-between text-gray-700 mb-2">
          <span>Subtotal</span>
          <span>{formatearCLP(total)}</span>
        </div>
        <div className="flex justify-between text-gray-700 mb-2">
          <span>Despacho</span>
          <span>Gratis</span>
        </div>
        <div className="border-t pt-4 mt-2 flex justify-between text-2xl font-bold text-gray-900">
          <span>Total a pagar</span>
          <span>{formatearCLP(total)}</span>
        </div>

        {error && <p className="text-red-600 mt-4">{error}</p>}

        <button
          onClick={handlePagar}
          disabled={procesando}
          className="mt-6 w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white py-4 rounded-lg text-lg font-bold transition flex items-center justify-center gap-3"
        >
          {procesando ? 'Conectando con WebPay...' : (
            <>
              <span className="bg-white text-red-600 font-black px-2 py-1 rounded text-sm">WP</span>
              Pagar con WebPay
            </>
          )}
        </button>
        <p className="text-xs text-gray-500 text-center mt-2">
          Seras redirigido al sitio seguro de WebPay Plus (simulado).
        </p>
      </div>
    </div>
  );
}
