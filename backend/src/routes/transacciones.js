const express = require('express');
const { db } = require('../db/database');

const router = express.Router();

/**
 * GET /api/transacciones
 * Query params: estado, desde, hasta, orden
 */
router.get('/', (req, res) => {
  const { estado, desde, hasta, orden } = req.query;

  let sql = 'SELECT * FROM transacciones WHERE 1=1';
  const params = [];

  if (estado && estado !== 'TODAS') {
    sql += ' AND estado = ?';
    params.push(estado);
  }
  if (desde) {
    sql += ' AND fecha_creacion >= ?';
    params.push(desde);
  }
  if (hasta) {
    sql += ' AND fecha_creacion <= ?';
    params.push(hasta + 'T23:59:59.999Z');
  }
  if (orden) {
    sql += ' AND orden_compra LIKE ?';
    params.push('%' + orden + '%');
  }

  sql += ' ORDER BY datetime(fecha_creacion) DESC';

  const filas = db.prepare(sql).all(...params);

  const transacciones = filas.map(t => ({
    ...t,
    items: JSON.parse(t.items_json || '[]'),
    items_json: undefined
  }));

  const totalVentas = transacciones
    .filter(t => t.estado === 'AUTORIZADA')
    .reduce((sum, t) => sum + t.monto, 0);

  res.json({
    total: transacciones.length,
    totalVentasCLP: totalVentas,
    transacciones
  });
});

/**
 * GET /api/transacciones/:token
 */
router.get('/:token', (req, res) => {
  const tx = db.prepare('SELECT * FROM transacciones WHERE token = ?').get(req.params.token);
  if (!tx) return res.status(404).json({ error: 'No encontrada' });

  res.json({
    ...tx,
    items: JSON.parse(tx.items_json || '[]'),
    items_json: undefined
  });
});

module.exports = router;
