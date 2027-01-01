const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireLogin } = require('../middleware/auth');

router.use(requireLogin);

// Ver carrito
router.get('/', (req, res) => {
  const carrito = req.session.carrito || [];
  const items = carrito
    .map((item) => {
      const prod = db.prepare('SELECT * FROM productos WHERE id = ?').get(item.producto_id);
      return prod ? { ...item, producto: prod } : null;
    })
    .filter(Boolean);

  const total = items.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);
  res.render('ordenes/carrito', { items, total });
});

// Agregar al carrito
router.post('/agregar', (req, res) => {
  const { producto_id, cantidad } = req.body;
  const prod = db.prepare('SELECT * FROM productos WHERE id = ?').get(producto_id);
  if (!prod) return res.redirect('/productos');

  const cant = parseInt(cantidad) || 1;
  if (cant < 1 || cant > prod.stock) return res.redirect('/productos');

  if (!req.session.carrito) req.session.carrito = [];
  const existente = req.session.carrito.find((i) => i.producto_id === prod.id);
  if (existente) existente.cantidad += cant;
  else req.session.carrito.push({ producto_id: prod.id, cantidad: cant });

  res.redirect('/ordenes');
});

// Quitar del carrito
router.post('/quitar/:id', (req, res) => {
  if (req.session.carrito) {
    req.session.carrito = req.session.carrito.filter(
      (i) => i.producto_id !== parseInt(req.params.id)
    );
  }
  res.redirect('/ordenes');
});

// Confirmar orden (transacción: crea orden + items + descuenta stock)
router.post('/confirmar', (req, res) => {
  const carrito = req.session.carrito || [];
  if (carrito.length === 0) return res.redirect('/ordenes');

  const usuario_id = req.session.usuario.id;
  const crearOrden = db.prepare('INSERT INTO ordenes (usuario_id, estado) VALUES (?, ?)');
  const insertItem = db.prepare(
    'INSERT INTO orden_items (orden_id, producto_id, cantidad, precio) VALUES (?, ?, ?, ?)'
  );
  const updateStock = db.prepare('UPDATE productos SET stock = stock - ? WHERE id = ?');

  const tx = db.transaction(() => {
    const info = crearOrden.run(usuario_id, 'pendiente');
    const orden_id = info.lastInsertRowid;

    for (const item of carrito) {
      const prod = db.prepare('SELECT * FROM productos WHERE id = ?').get(item.producto_id);
      if (!prod) throw new Error('Producto inexistente.');
      if (prod.stock < item.cantidad) throw new Error('Stock insuficiente: ' + prod.nombre);

      insertItem.run(orden_id, item.producto_id, item.cantidad, prod.precio);
      updateStock.run(item.cantidad, item.producto_id);
    }
    return orden_id;
  });

  try {
    tx();
    req.session.carrito = [];
    res.redirect('/mis-ordenes');
  } catch (e) {
    res.redirect('/ordenes');
  }
});

module.exports = router;