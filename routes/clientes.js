const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

router.get('/nuevo', (req, res) => {
  res.render('clientes/nuevo', { error: null, exito: null });
});

router.post('/nuevo', (req, res) => {
  const { nombre, correo, telefono, password } = req.body;
  try {
    if (!nombre || !correo || !password) {
      throw new Error('Nombre, correo y contraseña son obligatorios.');
    }
    const existe = db.prepare('SELECT id FROM usuarios WHERE correo = ?').get(correo);
    if (existe) throw new Error('El correo ya está registrado.');

    const hash = bcrypt.hashSync(password, 10);
    db.prepare(
      'INSERT INTO usuarios (nombre, correo, telefono, password_hash, rol) VALUES (?, ?, ?, ?, ?)'
    ).run(nombre, correo, telefono || null, hash, 'cliente');

    res.render('clientes/nuevo', {
      error: null,
      exito: 'Cliente registrado. Ya puedes iniciar sesión.'
    });
  } catch (e) {
    res.render('clientes/nuevo', { error: e.message, exito: null });
  }
});

module.exports = router;