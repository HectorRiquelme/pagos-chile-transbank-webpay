const express = require('express');
const crypto = require('crypto');
const { db } = require('../db/database');

const router = express.Router();

// URL base del "formulario Transbank" (frontend mock)
const WEBPAY_MOCK_FORM_URL = process.env.WEBPAY_MOCK_FORM_URL || 'http://localhost:5173/webpay-mock';

function generarToken() {
  return '01ab' + crypto.randomBytes(30).toString('hex');
}

function generarOrdenCompra() {
  return 'OC-' + Date.now().toString().slice(-8) + '-' + Math.floor(Math.random() * 900 + 100);
}

function generarCodigoAutorizacion() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * POST /api/webpay/create
 * Equivalente a Transaction.create() de Transbank.
 * Body: { monto, items, urlRetorno, sessionId? }
 * Response: { token, url, ordenCompra }
 */
router.post('/create', (req, res) => {
  const { monto, items, urlRetorno, sessionId } = req.body;

  if (!monto || monto <= 0) {
    return res.status(400).json({ error: 'Monto invalido' });
  }
  if (!urlRetorno) {
    return res.status(400).json({ error: 'urlRetorno requerido' });
  }

  const token = generarToken();
  const ordenCompra = generarOrdenCompra();
  const fechaCreacion = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO transacciones
      (token, orden_compra, session_id, monto, estado, items_json, fecha_creacion, url_retorno)
    VALUES (?, ?, ?, ?, 'INICIADA', ?, ?, ?)
  `);

  stmt.run(
    token,
    ordenCompra,
    sessionId || null,
    Math.round(monto),
    JSON.stringify(items || []),
    fechaCreacion,
    urlRetorno
  );

  res.json({
    token,
    url: WEBPAY_MOCK_FORM_URL,
    ordenCompra
  });
});

/**
 * POST /api/webpay/commit
 * Equivalente a Transaction.commit() de Transbank.
 * Body: { token, tarjetaUltimos4, tipoPago, cuotas }
 */
router.post('/commit', (req, res) => {
  const { token, tarjetaUltimos4, tipoPago, cuotas } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'Token requerido' });
  }

  const tx = db.prepare('SELECT * FROM transacciones WHERE token = ?').get(token);
  if (!tx) {
    return res.status(404).json({ error: 'Transaccion no encontrada' });
  }
  if (tx.estado !== 'INICIADA') {
    return res.status(400).json({ error: `Transaccion ya procesada (estado: ${tx.estado})` });
  }

  const codigoAutorizacion = generarCodigoAutorizacion();
  const fechaAutorizacion = new Date().toISOString();

  db.prepare(`
    UPDATE transacciones
    SET estado = 'AUTORIZADA',
        codigo_autorizacion = ?,
        tarjeta_ultimos4 = ?,
        tipo_pago = ?,
        cuotas = ?,
        fecha_autorizacion = ?
    WHERE token = ?
  `).run(
    codigoAutorizacion,
    tarjetaUltimos4 || '0000',
    tipoPago || 'VD',
    cuotas || 0,
    fechaAutorizacion,
    token
  );

  const actualizada = db.prepare('SELECT * FROM transacciones WHERE token = ?').get(token);

  res.json({
    vci: 'TSY',
    amount: actualizada.monto,
    status: 'AUTHORIZED',
    buyOrder: actualizada.orden_compra,
    sessionId: actualizada.session_id,
    cardDetail: { card_number: 'XXXXXXXXXXXX' + actualizada.tarjeta_ultimos4 },
    accountingDate: fechaAutorizacion.slice(0, 10),
    transactionDate: fechaAutorizacion,
    authorizationCode: actualizada.codigo_autorizacion,
    paymentTypeCode: actualizada.tipo_pago,
    responseCode: 0,
    installmentsNumber: actualizada.cuotas,
    token,
    items: JSON.parse(actualizada.items_json || '[]')
  });
});

/**
 * POST /api/webpay/reject
 * Simula rechazo desde el formulario mock.
 */
router.post('/reject', (req, res) => {
  const { token, motivo } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'Token requerido' });
  }

  const tx = db.prepare('SELECT * FROM transacciones WHERE token = ?').get(token);
  if (!tx) {
    return res.status(404).json({ error: 'Transaccion no encontrada' });
  }
  if (tx.estado !== 'INICIADA') {
    return res.status(400).json({ error: `Transaccion ya procesada (estado: ${tx.estado})` });
  }

  db.prepare(`
    UPDATE transacciones
    SET estado = 'RECHAZADA', fecha_autorizacion = ?
    WHERE token = ?
  `).run(new Date().toISOString(), token);

  res.json({
    status: 'REJECTED',
    token,
    motivo: motivo || 'Rechazada por el usuario'
  });
});

module.exports = router;
