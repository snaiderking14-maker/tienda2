const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { requireLogin } = require('../middleware/auth');

router.get('/login', (req, res) => {
  res.render('auth/login', { error: null });
});

router.post('/login', (req, res) => {
  const { correo, password } = req.body;
  const user = db.prepare('SELECT * FROM usuarios WHERE correo = ?').get(correo);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.render('auth/login', { error: 'Correo o contraseña incorrectos.' });
  }

  req.session.usuario = {
    id: user.id,
    nombre: user.nombre,
    correo: user.correo,
    rol: user.rol
  };
  res.redirect('/inicio');
});

router.get('/inicio', requireLogin, (req, res) => {
  res.render('inicio');
});

router.get('/salir', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = router;