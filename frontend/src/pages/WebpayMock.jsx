import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { formatearCLP } from '../components/FormatoCLP.jsx';

export default function WebpayMock() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token_ws');

  const [transaccion, setTransaccion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [numTarjeta, setNumTarjeta] = useState('4051 8856 0044 6623');
  const [vencimiento, setVencimiento] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [tipoPago, setTipoPago] = useState('VD');
  const [cuotas, setCuotas] = useState(0);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Token de transaccion no valido');
      setCargando(false);
      return;
    }
    fetch(`/api/transacciones/${token}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error);
        else setTransaccion(data);
        setCargando(false);
      })
      .catch(() => {
        setError('Error al consultar transaccion');
        setCargando(false);
      });
  }, [token]);

  const formatearTarjeta = (valor) => {
    return valor.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handlePagar = async (e) => {
    e.preventDefault();
    setProcesando(true);

    const soloDigitos = numTarjeta.replace(/\s/g, '');
    if (soloDigitos.length < 13) {
      alert('Numero de tarjeta invalido');
      setProcesando(false);
      return;
    }

    try {
      const res = await fetch('/api/webpay/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          tarjetaUltimos4: soloDigitos.slice(-4),
          tipoPago,
          cuotas: parseInt(cuotas, 10) || 0
        })
      });

      if (!res.ok) throw new Error('Error al procesar pago');
      // Redirigir al sitio comercio con token_ws (asi funciona Transbank)
      setTimeout(() => {
        navigate(`/retorno?token_ws=${token}&estado=exito`);
      }, 800);
    } catch (err) {
      alert(err.message);
      setProcesando(false);
    }
  };

  const handleRechazar = async () => {
    if (!confirm('Seguro deseas cancelar el pago?')) return;
    try {
      await fetch('/api/webpay/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, motivo: 'Cancelado por usuario' })
      });
    } finally {
      navigate(`/retorno?token_ws=${token}&estado=rechazado`);
    }
  };

  if (cargando) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (error || !transaccion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white p-8 rounded shadow max-w-md text-center">
          <h2 className="text-xl font-bold text-red-600">Error</h2>
          <p className="mt-2">{error}</p>
          <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 bg-gray-900 text-white rounded">Volver al inicio</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Barra superior simulando Transbank */}
        <div className="bg-white rounded-t-lg shadow border-t-4 border-red-600 p-6 flex items-center justify-between">
          <div>
            <div className="text-3xl font-black text-red-600">
              WebPay<span className="text-gray-800">Plus</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Ambiente de integracion - SIMULADO</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Conexion segura</p>
            <p className="text-sm font-semibold text-green-700">HTTPS</p>
          </div>
        </div>

        <div className="bg-white shadow-lg p-6">
          <div className="bg-gray-50 border border-gray-200 rounded p-4 mb-6">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Comercio:</span>
              <span className="font-semibold">Tienda Austral SpA</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 mt-1">
              <span>Orden de compra:</span>
              <span className="font-mono">{transaccion.orden_compra}</span>
            </div>
            <div className="flex justify-between text-lg text-gray-900 mt-3 pt-3 border-t border-gray-200">
              <span className="font-semibold">Monto a pagar:</span>
              <span className="font-black text-red-600">{formatearCLP(transaccion.monto)}</span>
            </div>
          </div>

          <form onSubmit={handlePagar} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de tarjeta</label>
              <div className="flex gap-2">
                {[
                  { v: 'VD', l: 'Debito' },
                  { v: 'VN', l: 'Credito' },
                  { v: 'VP', l: 'Prepago' }
                ].map(t => (
                  <button
                    type="button"
                    key={t.v}
                    onClick={() => setTipoPago(t.v)}
                    className={`flex-1 py-2 rounded border ${tipoPago === t.v ? 'bg-red-600 text-white border-red-600' : 'bg-white border-gray-300 text-gray-700'}`}
                  >
                    {t.l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Numero de tarjeta</label>
              <input
                type="text"
                value={numTarjeta}
                onChange={e => setNumTarjeta(formatearTarjeta(e.target.value))}
                className="w-full border border-gray-300 rounded px-3 py-2 font-mono tracking-wider focus:outline-none focus:border-red-500"
                placeholder="0000 0000 0000 0000"
                maxLength={19}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Usa cualquier numero ficticio. Ej: 4051 8856 0044 6623</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Vencimiento</label>
                <input
                  type="text"
                  value={vencimiento}
                  onChange={e => setVencimiento(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-red-500"
                  placeholder="MM/AA"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">CVV</label>
                <input
                  type="password"
                  value={cvv}
                  onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-red-500"
                  placeholder="123"
                  required
                />
              </div>
            </div>

            {tipoPago === 'VN' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cuotas</label>
                <select
                  value={cuotas}
                  onChange={e => setCuotas(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value={0}>Sin cuotas</option>
                  <option value={3}>3 cuotas</option>
                  <option value={6}>6 cuotas</option>
                  <option value={12}>12 cuotas</option>
                </select>
              </div>
            )}

            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={procesando}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white py-3 rounded font-bold text-lg"
              >
                {procesando ? 'Procesando pago...' : 'Pagar ' + formatearCLP(transaccion.monto)}
              </button>
              <button
                type="button"
                onClick={handleRechazar}
                disabled={procesando}
                className="w-full bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 py-2 rounded font-medium"
              >
                Anular compra
              </button>
            </div>
          </form>
        </div>

        <div className="bg-gray-800 text-gray-300 rounded-b-lg px-6 py-3 text-xs">
          <p>Este es un ambiente SIMULADO con fines educativos. No se procesan pagos reales.</p>
        </div>
      </div>
    </div>
  );
}
