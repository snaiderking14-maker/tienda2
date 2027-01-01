const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok', db: 'conectada' });
  } catch (e) {
    res.status(500).json({ status: 'error', db: 'desconectada' });
  }
});

module.exports = router;