const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'webpay.db');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transacciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT UNIQUE NOT NULL,
      orden_compra TEXT NOT NULL,
      session_id TEXT,
      monto INTEGER NOT NULL,
      estado TEXT NOT NULL DEFAULT 'INICIADA',
      codigo_autorizacion TEXT,
      tarjeta_ultimos4 TEXT,
      tipo_pago TEXT,
      cuotas INTEGER DEFAULT 0,
      items_json TEXT,
      fecha_creacion TEXT NOT NULL,
      fecha_autorizacion TEXT,
      url_retorno TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_tx_estado ON transacciones(estado);
    CREATE INDEX IF NOT EXISTS idx_tx_fecha ON transacciones(fecha_creacion);
    CREATE INDEX IF NOT EXISTS idx_tx_orden ON transacciones(orden_compra);
  `);
  console.log('  Base de datos inicializada correctamente.');
}

module.exports = { db, initDb };
