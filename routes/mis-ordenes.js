const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireLogin } = require('../middleware/auth');

router.use(requireLogin);

router.get('/', (req, res) => {
  const ordenes = db
    .prepare('SELECT * FROM ordenes WHERE usuario_id = ? ORDER BY creada DESC')
    .all(req.session.usuario.id);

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

  res.render('ordenes/mis-ordenes', { ordenes });
});

module.exports = router;