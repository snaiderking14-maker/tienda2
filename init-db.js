const bcrypt = require('bcryptjs');
const db = require('./db');

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT UNIQUE NOT NULL,
      telefono TEXT,
      password_hash TEXT NOT NULL,
      rol TEXT NOT NULL DEFAULT 'cliente'
    );

    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL CHECK (precio >= 0),
      stock INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS ordenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      creada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    );

    CREATE TABLE IF NOT EXISTS orden_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orden_id INTEGER NOT NULL,
      producto_id INTEGER NOT NULL,
      cantidad INTEGER NOT NULL CHECK (cantidad > 0),
      precio REAL NOT NULL,
      FOREIGN KEY (orden_id) REFERENCES ordenes(id),
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    );
  `);

  // Administrador base
  const admin = db.prepare('SELECT id FROM usuarios WHERE correo = ?').get('admin@tienda.com');
  if (!admin) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare(
      'INSERT INTO usuarios (nombre, correo, telefono, password_hash, rol) VALUES (?, ?, ?, ?, ?)'
    ).run('Administrador', 'admin@tienda.com', '0000000000', hash, 'admin');
  }

  // Productos base (solo si la tabla está vacía)
  const count = db.prepare('SELECT COUNT(*) AS c FROM productos').get().c;
  if (count === 0) {
    const insert = db.prepare('INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)');
    [
      ['Camisa', 250.0, 10],
      ['Pantalón', 450.0, 5],
      ['Zapatos', 800.0, 3],
      ['Gorra', 150.0, 20]
    ].forEach((p) => insert.run(...p));
  }
}

init();
console.log('[init-db] Base de datos lista (tablas + datos base).');

module.exports = init;