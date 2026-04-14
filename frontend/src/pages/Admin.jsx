import { useEffect, useState } from 'react';
import { formatearCLP, formatearFecha } from '../components/FormatoCLP.jsx';

export default function Admin() {
  const [data, setData] = useState({ transacciones: [], total: 0, totalVentasCLP: 0 });
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({
    estado: 'TODAS',
    desde: '',
    hasta: '',
    orden: ''
  });
  const [detalle, setDetalle] = useState(null);

  const cargarDatos = () => {
    setCargando(true);
    const qs = new URLSearchParams();
    Object.entries(filtros).forEach(([k, v]) => { if (v) qs.append(k, v); });
    fetch('/api/transacciones?' + qs.toString())
      .then(r => r.json())
      .then(d => { setData(d); setCargando(false); })
      .catch(() => setCargando(false));
  };

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line
  }, []);

  const estadoColor = (e) => {
    if (e === 'AUTORIZADA') return 'bg-green-100 text-green-800';
    if (e === 'RECHAZADA') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const limpiarFiltros = () => {
    setFiltros({ estado: 'TODAS', desde: '', hasta: '', orden: '' });
    setTimeout(cargarDatos, 0);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Panel Admin - Ventas</h1>
        <div className="flex gap-6 text-right">
          <div>
            <p className="text-xs text-gray-500 uppercase">Transacciones</p>
            <p className="text-2xl font-bold text-gray-900">{data.total}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">Ventas autorizadas</p>
            <p className="text-2xl font-bold text-green-700">{formatearCLP(data.totalVentasCLP)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Estado</label>
            <select
              value={filtros.estado}
              onChange={e => setFiltros({ ...filtros, estado: e.target.value })}
              className="w-full border rounded px-2 py-2 text-sm"
            >
              <option value="TODAS">Todas</option>
              <option value="INICIADA">Iniciada</option>
              <option value="AUTORIZADA">Autorizada</option>
              <option value="RECHAZADA">Rechazada</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Desde</label>
            <input
              type="date"
              value={filtros.desde}
              onChange={e => setFiltros({ ...filtros, desde: e.target.value })}
              className="w-full border rounded px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Hasta</label>
            <input
              type="date"
              value={filtros.hasta}
              onChange={e => setFiltros({ ...filtros, hasta: e.target.value })}
              className="w-full border rounded px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Orden de compra</label>
            <input
              type="text"
              value={filtros.orden}
              onChange={e => setFiltros({ ...filtros, orden: e.target.value })}
              placeholder="OC-..."
              className="w-full border rounded px-2 py-2 text-sm"
            />
          </div>
          <div className="flex items-end gap-2">
            <button onClick={cargarDatos} className="flex-1 bg-gray-900 text-white py-2 rounded text-sm font-medium hover:bg-gray-700">
              Filtrar
            </button>
            <button onClick={limpiarFiltros} className="flex-1 bg-white border border-gray-300 py-2 rounded text-sm font-medium hover:bg-gray-100">
              Limpiar
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {cargando ? (
          <p className="p-6 text-center text-gray-500">Cargando...</p>
        ) : data.transacciones.length === 0 ? (
          <p className="p-6 text-center text-gray-500">No hay transacciones que coincidan con los filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="text-left px-4 py-3">Orden</th>
                  <th className="text-left px-4 py-3">Fecha</th>
                  <th className="text-right px-4 py-3">Monto</th>
                  <th className="text-center px-4 py-3">Estado</th>
                  <th className="text-left px-4 py-3">Cod. Auth</th>
                  <th className="text-left px-4 py-3">Tarjeta</th>
                  <th className="text-center px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.transacciones.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{t.orden_compra}</td>
                    <td className="px-4 py-3 text-gray-600">{formatearFecha(t.fecha_creacion)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatearCLP(t.monto)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${estadoColor(t.estado)}`}>
                        {t.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{t.codigo_autorizacion || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{t.tarjeta_ultimos4 ? `****${t.tarjeta_ultimos4}` : '-'}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => setDetalle(t)} className="text-red-600 hover:text-red-800 text-xs font-semibold">
                        Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detalle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setDetalle(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">Detalle transaccion</h2>
                <button onClick={() => setDetalle(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
              </div>
              <div className="space-y-2 text-sm">
                <Dato k="Orden" v={detalle.orden_compra} />
                <Dato k="Token" v={<span className="font-mono text-xs break-all">{detalle.token}</span>} />
                <Dato k="Estado" v={detalle.estado} />
                <Dato k="Monto" v={formatearCLP(detalle.monto)} />
                <Dato k="Fecha creacion" v={formatearFecha(detalle.fecha_creacion)} />
                <Dato k="Fecha autorizacion" v={formatearFecha(detalle.fecha_autorizacion)} />
                <Dato k="Codigo autorizacion" v={detalle.codigo_autorizacion || '-'} />
                <Dato k="Tarjeta" v={detalle.tarjeta_ultimos4 ? `**** **** **** ${detalle.tarjeta_ultimos4}` : '-'} />
                <Dato k="Tipo pago" v={detalle.tipo_pago || '-'} />
                <Dato k="Cuotas" v={detalle.cuotas || 0} />
              </div>
              {detalle.items && detalle.items.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <h3 className="font-semibold mb-2">Productos</h3>
                  <ul className="text-sm space-y-1">
                    {detalle.items.map(i => (
                      <li key={i.id} className="flex justify-between">
                        <span>{i.nombre} x{i.cantidad}</span>
                        <span>{formatearCLP(i.precio * i.cantidad)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Dato({ k, v }) {
  return (
    <div className="flex justify-between border-b border-gray-100 py-1">
      <span className="text-gray-600">{k}</span>
      <span className="font-medium text-gray-900 text-right">{v}</span>
    </div>
  );
}
