import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { usuario, password } = req.body || {};
    if (!usuario || !password) {
      return res.status(400).json({ message: 'Usuario y contraseña son obligatorios' });
    }

    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.usuario, u.contrasena_hash, u.activo AS usuario_activo,
        emp.activo AS empleado_activo,
        pe.nombres, pe.apellido_paterno, pe.apellido_materno
       FROM usuario u
       INNER JOIN empleado emp ON u.id_empleado = emp.id_empleado
       INNER JOIN persona pe ON emp.id_persona = pe.id_persona
       WHERE u.usuario = ?`,
      [String(usuario).trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
    }

    const row = rows[0];
    const usuarioActivo = row.usuario_activo === 1 || row.usuario_activo === true;
    const empleadoActivo = row.empleado_activo === 1 || row.empleado_activo === true;
    if (!usuarioActivo || !empleadoActivo) {
      return res.status(403).json({ message: 'Cuenta desactivada' });
    }

    const raw = row.contrasena_hash;
    const hash =
      typeof raw === 'string'
        ? raw.trim()
        : Buffer.isBuffer(raw)
          ? raw.toString('utf8').trim()
          : String(raw ?? '').trim();

    if (!hash.startsWith('$2')) {
      console.error(`[auth] usuario "${row.usuario}" no tiene hash bcrypt (ejecute backend/sql/install_completo_hospital_admision.sql o un UPDATE de contrasena_hash).`);
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
    }

    const ok = bcrypt.compareSync(String(password), hash);
    if (!ok) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
    }

    const [roles] = await pool.query(
      `SELECT r.id_rol, r.nombre, r.descripcion
       FROM usuario_rol ur
       INNER JOIN rol r ON ur.id_rol = r.id_rol
       WHERE ur.id_usuario = ?
       ORDER BY r.id_rol ASC`,
      [row.id_usuario]
    );

    if (roles.length === 0) {
      return res.status(403).json({ message: 'El usuario no tiene roles asignados' });
    }

    const rol = roles[0];
    const nombreCompleto = [row.nombres, row.apellido_paterno].filter(Boolean).join(' ');

    try {
      await pool.query('UPDATE usuario SET ultimo_acceso = NOW() WHERE id_usuario = ?', [row.id_usuario]);
    } catch (updErr) {
      if (updErr.errno !== 1054) throw updErr;
      // 1054 = columna desconocida; esquemas sin ultimo_acceso siguen pudiendo iniciar sesión
    }

    res.json({
      user: {
        id_usuario: row.id_usuario,
        usuario: row.usuario,
        nombre: nombreCompleto,
        rol: rol.nombre,
        id_rol: rol.id_rol,
      },
    });
  } catch (err) {
    console.error('POST /api/auth/login:', err);
    res.status(500).json({ message: 'Error al iniciar sesión', error: err.message });
  }
});

export default router;
