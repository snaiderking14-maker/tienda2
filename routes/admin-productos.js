const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

router.use(requireAdmin);

router.get('/', (req, res) => {
  const productos = db.prepare('SELECT * FROM productos ORDER BY nombre').all();
  res.render('admin/productos', { productos, error: null });
});

router.post('/', (req, res) => {
  const { nombre, precio, stock } = req.body;
  try {
    if (!nombre || precio === undefined || precio === '') {
      throw new Error('Nombre y precio son obligatorios.');
    }
    const p = parseFloat(precio);
    const s = parseInt(stock) || 0;
    if (p < 0) throw new Error('El precio no puede ser negativo.');
    db.prepare('INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)').run(nombre, p, s);
    res.redirect('/admin/productos');
  } catch (e) {
    const productos = db.prepare('SELECT * FROM productos ORDER BY nombre').all();
    res.render('admin/productos', { productos, error: e.message });
  }
});

router.put('/:id', (req, res) => {
  const { nombre, precio, stock } = req.body;
  try {
    const p = parseFloat(precio);
    const s = parseInt(stock) || 0;
    if (!nombre || p < 0) throw new Error('Datos inválidos.');
    db.prepare('UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?')
      .run(nombre, p, s, req.params.id);
  } catch (e) {
    // ignorar y volver
  }
  res.redirect('/admin/productos');
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM productos WHERE id = ?').run(req.params.id);
  } catch (e) {
    // Si tiene órdenes asociadas, la FK lo impide.
  }
  res.redirect('/admin/productos');
});

module.exports = router;