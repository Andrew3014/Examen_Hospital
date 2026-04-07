import './loadEnv.js';
import express from 'express';
import cors from 'cors';
import { pool } from './db.js';
import pacientesRouter from './routes/pacientes.js';
import citasRouter from './routes/citas.js';
import authRouter from './routes/auth.js';
import catalogosRouter from './routes/catalogos.js';

const app = express();
const port = Number(process.env.API_PORT || 4000);
const FRONTEND_DEV_URL = 'http://localhost:3000';
const nodeEnv = process.env.NODE_ENV || 'development';
const corsAllowAll = nodeEnv !== 'production';

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:4173',
];
app.use(cors({ origin: function(origin, callback) {
  if (!origin || allowedOrigins.indexOf(origin) !== -1 || corsAllowAll) {
    callback(null, true);
  } else {
    callback(new Error('CORS policy: Origin not allowed: ' + origin));
  }
}}));
app.use(express.json());

app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>API Hospital</title></head>
<body style="font-family:system-ui;max-width:40rem;margin:2rem">
  <h1>Backend en marcha</h1>
  <p>Si ves esta página, Express está escuchando en el puerto ${port}.</p>
  <p><strong>La web (login)</strong> no es aquí: abra <a href="${FRONTEND_DEV_URL}">${FRONTEND_DEV_URL}</a> con el front en marcha (<code>npm run dev</code> en la carpeta del proyecto).</p>
  <ul>
    <li><a href="/api/health">Estado MySQL (JSON)</a></li>
    <li><a href="/api/health?plain=1">Estado MySQL (texto simple)</a> — útil si el JSON no se ve</li>
  </ul>
  <p><small>En DevTools, la petición <strong>OPTIONS</strong> suele tener cuerpo vacío; abre la fila <strong>GET</strong> /api/health.</small></p>
</body></html>`);
});

app.get('/api/health', async (req, res) => {
  const plain = req.query.plain === '1' || req.query.plain === 'true';
  try {
    await pool.query('SELECT 1 AS ok');
    res.setHeader('Cache-Control', 'no-store');
    if (plain) {
      return res.type('text/plain; charset=utf-8').send('OK — MySQL conectado correctamente.');
    }
    return res.type('application/json').json({ ok: true, database: 'connected' });
  } catch (err) {
    console.error('[health] MySQL:', err.code || err.message);
    const detail = err.sqlMessage || err.message;
    if (plain) {
      return res.status(503).type('text/plain; charset=utf-8').send(`ERROR MySQL: ${detail}`);
    }
    return res.status(503).type('application/json').json({
      ok: false,
      database: 'error',
      error: detail,
      code: err.code,
    });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/catalogos', catalogosRouter);
app.use('/api/pacientes', pacientesRouter);
app.use('/api/citas', citasRouter);

app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).type('application/json').json({ message: 'Ruta API no encontrada', path: req.originalUrl });
  }
  res.status(404).type('html').send(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Usa el puerto 3000</title></head>
<body style="font-family:system-ui;max-width:36rem;margin:2rem;line-height:1.5">
  <h1>No es la página web</h1>
  <p>Estás en la <strong>API</strong> (puerto <strong>${port}</strong>). Las pantallas de login y el menú están en <strong>Vite</strong>, puerto <strong>3000</strong>.</p>
  <p><a href="${FRONTEND_DEV_URL}" style="font-size:1.25rem">Abrir la aplicación → ${FRONTEND_DEV_URL}</a></p>
  <p><small>Use siempre <strong>http://</strong> (no https). Si Vite eligió otro puerto, mire la terminal donde ejecutó <code>npm run dev</code>.</small></p>
</body></html>`);
});

app.listen(port, async () => {
  console.log(`Hospital backend corriendo en http://localhost:${port}`);
  try {
    await pool.query('SELECT 1');
    console.log('MySQL: conexión correcta a', process.env.DB_DATABASE || 'hospital_admision');
  } catch (e) {
    console.error('MySQL: no se pudo conectar — revise backend/.env (host, usuario, contraseña, base).');
    console.error('       ', e.sqlMessage || e.message);
  }
});
