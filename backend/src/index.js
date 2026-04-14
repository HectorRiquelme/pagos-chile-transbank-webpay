const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const { initDb } = require('./db/database');
const productosRouter = require('./routes/productos');
const webpayRouter = require('./routes/webpay');
const transaccionesRouter = require('./routes/transacciones');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Inicializar base de datos SQLite
initDb();

app.get('/', (req, res) => {
  res.json({
    servicio: 'WebPay Plus Mock API',
    autor: 'Hector Riquelme',
    version: '1.0.0',
    endpoints: [
      'GET  /api/productos',
      'POST /api/webpay/create',
      'POST /api/webpay/commit',
      'POST /api/webpay/reject',
      'GET  /api/transacciones',
      'GET  /api/transacciones/:token'
    ]
  });
});

app.use('/api/productos', productosRouter);
app.use('/api/webpay', webpayRouter);
app.use('/api/transacciones', transaccionesRouter);

app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
});

app.listen(PORT, () => {
  console.log(`\n  Servidor WebPay Mock corriendo en http://localhost:${PORT}`);
  console.log(`  Base de datos: ${path.join(__dirname, 'data', 'webpay.db')}\n`);
});
