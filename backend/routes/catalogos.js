import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/especialidades', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_especialidad, nombre, descripcion FROM especialidad ORDER BY nombre'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Error listando especialidades',
      error: err.sqlMessage || err.message,
    });
  }
});

router.get('/medicos', async (req, res) => {
  try {
    const esp = req.query.id_especialidad;
    let sql = `
      SELECT m.id_medico, m.matricula_profesional, m.id_especialidad,
        esp.nombre AS especialidad,
        pe.nombres, pe.apellido_paterno, pe.apellido_materno,
        CONCAT_WS(' ', pe.nombres, pe.apellido_paterno) AS nombre_completo
      FROM medico m
      INNER JOIN empleado e ON m.id_empleado = e.id_empleado
      INNER JOIN persona pe ON e.id_persona = pe.id_persona
      INNER JOIN especialidad esp ON m.id_especialidad = esp.id_especialidad
      WHERE e.activo = 1
    `;
    const params = [];
    if (esp !== undefined && esp !== '') {
      sql += ' AND m.id_especialidad = ?';
      params.push(Number(esp));
    }
    sql += ' ORDER BY esp.nombre, pe.apellido_paterno, pe.nombres';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Error listando médicos',
      error: err.sqlMessage || err.message,
    });
  }
});

router.get('/habitaciones', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_habitacion, numero, piso, tipo, disponible FROM habitacion ORDER BY piso, numero'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Error listando habitaciones',
      error: err.sqlMessage || err.message,
    });
  }
});

router.get('/habitaciones-disponibles', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_habitacion, numero, piso, tipo FROM habitacion WHERE disponible = TRUE ORDER BY piso, numero'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Error listando habitaciones disponibles',
      error: err.sqlMessage || err.message,
    });
  }
});

router.get('/tipos-examen', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_tipo_examen, nombre, descripcion FROM tipo_examen ORDER BY nombre'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Error listando tipos de examen',
      error: err.sqlMessage || err.message,
    });
  }
});

export default router;
