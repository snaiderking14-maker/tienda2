const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

router.use(requireAdmin);

router.get('/', (req, res) => {
  const ordenes = db
    .prepare(
      `SELECT o.*, u.nombre AS usuario_nombre, u.correo AS usuario_correo
       FROM ordenes o
       JOIN usuarios u ON u.id = o.usuario_id
       ORDER BY o.creada DESC`
    )
    .all();

  ordenes.forEach((o) => {
    o.items = db
      .prepare(
        `SELECT oi.*, p.nombre AS producto_nombre
         FROM orden_items oi
         JOIN productos p ON p.id = oi.producto_id
         WHERE oi.orden_id = ?`
      )
      .all(o.id);
    o.total = o.items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  });

  res.render('admin/ordenes', { ordenes });
});

router.post('/:id/procesar', (req, res) => {
  db.prepare('UPDATE ordenes SET estado = ? WHERE id = ?').run('procesado', req.params.id);
  res.redirect('/admin/ordenes');
});

module.exports = router;