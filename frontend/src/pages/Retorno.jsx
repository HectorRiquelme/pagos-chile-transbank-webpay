import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext.jsx';
import { formatearCLP, formatearFecha } from '../components/FormatoCLP.jsx';

export default function Retorno() {
  const [params] = useSearchParams();
  const token = params.get('token_ws');
  const estado = params.get('estado');
  const { limpiar } = useCarrito();

  const [tx, setTx] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!token) {
      setCargando(false);
      return;
    }
    fetch(`/api/transacciones/${token}`)
      .then(r => r.json())
      .then(data => {
        setTx(data);
        if (data.estado === 'AUTORIZADA') {
          limpiar();
        }
        setCargando(false);
      })
      .catch(() => setCargando(false));
    // eslint-disable-next-line
  }, [token]);

  if (cargando) {
    return <div className="min-h-screen flex items-center justify-center">Cargando comprobante...</div>;
  }

  if (!tx) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Transaccion no encontrada</h1>
        <Link to="/" className="inline-block mt-4 text-red-600">Volver al inicio</Link>
      </div>
    );
  }

  const esExito = tx.estado === 'AUTORIZADA';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className={`rounded-lg shadow-lg overflow-hidden ${esExito ? 'border-t-4 border-green-500' : 'border-t-4 border-red-500'}`}>
        <div className={`p-6 text-center ${esExito ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center text-3xl ${esExito ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            {esExito ? '✓' : '✗'}
          </div>
          <h1 className={`text-2xl font-bold mt-4 ${esExito ? 'text-green-800' : 'text-red-800'}`}>
            {esExito ? 'Pago exitoso' : 'Pago rechazado'}
          </h1>
          <p className="text-gray-600 mt-1">
            {esExito ? 'Tu compra ha sido procesada correctamente.' : 'La transaccion no se completo.'}
          </p>
        </div>

        <div className="bg-white p-6">
          <h2 className="font-bold text-gray-900 text-lg mb-4">Comprobante de transaccion</h2>

          <div className="space-y-2 text-sm">
            <Fila etiqueta="Numero de orden" valor={<span className="font-mono">{tx.orden_compra}</span>} />
            <Fila etiqueta="Estado" valor={
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${esExito ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {tx.estado}
              </span>
            } />
            <Fila etiqueta="Monto" valor={<span className="font-bold text-lg">{formatearCLP(tx.monto)}</span>} />
            <Fila etiqueta="Fecha" valor={formatearFecha(tx.fecha_autorizacion || tx.fecha_creacion)} />
            {esExito && (
              <>
                <Fila etiqueta="Codigo autorizacion" valor={<span className="font-mono font-bold">{tx.codigo_autorizacion}</span>} />
                <Fila etiqueta="Tarjeta" valor={`**** **** **** ${tx.tarjeta_ultimos4}`} />
                <Fila etiqueta="Tipo de pago" valor={tipoPagoTexto(tx.tipo_pago)} />
                {tx.cuotas > 0 && <Fila etiqueta="Cuotas" valor={`${tx.cuotas} cuotas`} />}
              </>
            )}
            <Fila etiqueta="Token WebPay" valor={<span className="font-mono text-xs break-all">{tx.token}</span>} />
          </div>

          {tx.items && tx.items.length > 0 && (
            <div className="mt-6 pt-4 border-t">
              <h3 className="font-semibold text-gray-900 mb-2">Detalle de productos</h3>
              <div className="space-y-1 text-sm">
                {tx.items.map(i => (
                  <div key={i.id} className="flex justify-between">
                    <span>{i.nombre} x{i.cantidad}</span>
                    <span className="font-medium">{formatearCLP(i.precio * i.cantidad)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <Link to="/" className="flex-1 text-center bg-gray-900 hover:bg-gray-700 text-white py-2 rounded font-medium">
              Seguir comprando
            </Link>
            <Link to="/admin" className="flex-1 text-center bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 py-2 rounded font-medium">
              Ver ventas
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Fila({ etiqueta, valor }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100">
      <span className="text-gray-600">{etiqueta}</span>
      <span className="text-gray-900">{valor}</span>
    </div>
  );
}

function tipoPagoTexto(codigo) {
  const mapa = { VD: 'Debito', VN: 'Credito', VP: 'Prepago' };
  return mapa[codigo] || codigo;
}
