require('dotenv').config();
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const methodOverride = require('method-override');
const path = require('path');

require('./db');
require('./init-db'); // crea tablas y datos base al iniciar

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

app.use(
  session({
    store: new SQLiteStore({
      db: 'sessions.db',
      dir: '.',
      table: 'session' // cumple el esquema: sid, sess, expire
    }),
    secret: process.env.SESSION_SECRET || 'secreto-super-seguro',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 día
  })
);

// Exponer usuario en vistas
app.use((req, res, next) => {
  res.locals.usuario = req.session.usuario || null;
  next();
});

// Rutas
app.use('/health', require('./routes/health'));
app.use('/clientes', require('./routes/clientes'));
app.use('/', require('./routes/auth'));
app.use('/productos', require('./routes/productos'));
app.use('/admin/productos', require('./routes/admin-productos'));
app.use('/ordenes', require('./routes/ordenes'));
app.use('/mis-ordenes', require('./routes/mis-ordenes'));
app.use('/admin/ordenes', require('./routes/admin-ordenes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});