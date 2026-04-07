import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

// GET - Listar todos los pacientes
router.get('/', async (req, res) => {
  try {
    const q = req.query.q ? `%${String(req.query.q).trim()}%` : null;
    let query = `
      SELECT p.id_paciente, p.id_persona, pe.numero_documento, pe.nombres, 
             pe.apellido_paterno, pe.apellido_materno, pe.fecha_nacimiento, 
             pe.telefono, pe.correo, p.numero_historial, p.grupo_sanguineo, 
             p.factor_rh, p.contacto_emergencia_nombre, p.contacto_emergencia_telefono, 
             p.activo, p.fecha_alta
      FROM paciente p
      INNER JOIN persona pe ON p.id_persona = pe.id_persona
    `;
    const params = [];
    if (q) {
      query += ` WHERE p.numero_historial LIKE ? OR pe.numero_documento LIKE ? OR pe.nombres LIKE ? OR pe.apellido_paterno LIKE ?`;
      params.push(q, q, q, q);
    }
    query += ' ORDER BY p.fecha_alta DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Error en GET /api/pacientes:', err);
    res.status(500).json({ message: 'Error listando pacientes', error: err.message });
  }
});

// GET - Obtener paciente por ID
router.get('/:id(\\d+)', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT p.id_paciente, p.id_persona, pe.numero_documento, pe.nombres, 
              pe.apellido_paterno, pe.apellido_materno, pe.fecha_nacimiento, 
              pe.telefono, pe.correo, p.numero_historial, p.grupo_sanguineo, 
              p.factor_rh, p.contacto_emergencia_nombre, p.contacto_emergencia_telefono, 
              p.activo, p.fecha_alta
       FROM paciente p
       INNER JOIN persona pe ON p.id_persona = pe.id_persona
       WHERE p.id_paciente = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Paciente no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error obteniendo paciente', error: err.message });
  }
});

// GET - Historial médico del paciente
router.get('/:id(\\d+)/historial-medico', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT id_historial, id_paciente, fecha_apertura, observaciones_generales
       FROM historial_medico
       WHERE id_paciente = ?
       ORDER BY fecha_apertura DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error listando historial', error: err.message });
  }
});

// POST - Registrar nuevo paciente
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      nombres, apellido_paterno, apellido_materno, numero_documento,
      fecha_nacimiento, id_genero, id_estado_civil, direccion, telefono, correo,
      grupo_sanguineo, factor_rh, contacto_emergencia_nombre, contacto_emergencia_telefono
    } = req.body;

    if (!nombres || !numero_documento || !apellido_paterno) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    await conn.beginTransaction();

    // 1. Insertar persona
    const [personaResult] = await conn.query(
      `INSERT INTO persona (numero_documento, nombres, apellido_paterno, apellido_materno, 
        fecha_nacimiento, id_genero, id_estado_civil, direccion, telefono, correo, fecha_registro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [numero_documento, nombres, apellido_paterno, apellido_materno || null, 
       fecha_nacimiento, id_genero || 1, id_estado_civil || null, 
       direccion || null, telefono || null, correo || null]
    );

    const id_persona = personaResult.insertId;
    const numeroHistorial = `HC-${String(id_persona).padStart(6, '0')}`;

    // 2. Insertar paciente
    const [pacienteResult] = await conn.query(
      `INSERT INTO paciente (id_persona, numero_historial, grupo_sanguineo, factor_rh, 
        contacto_emergencia_nombre, contacto_emergencia_telefono, activo, fecha_alta)
       VALUES (?, ?, ?, ?, ?, ?, 1, NOW())`,
      [id_persona, numeroHistorial, grupo_sanguineo || null, factor_rh || null, 
       contacto_emergencia_nombre, contacto_emergencia_telefono]
    );

    const id_paciente = pacienteResult.insertId;

    // 3. Insertar historial médico
    await conn.query(
      `INSERT INTO historial_medico (id_paciente, fecha_apertura, observaciones_generales)
       VALUES (?, NOW(), ?)`,
      [id_paciente, `Paciente registrado el ${new Date().toLocaleDateString()}`]
    );

    await conn.commit();

    res.status(201).json({
      message: 'Paciente registrado exitosamente',
      id_paciente,
      numero_historial: numeroHistorial
    });
  } catch (err) {
    await conn.rollback();
    console.error('Error registrando paciente:', err);
    res.status(500).json({ message: 'Error registrando paciente', error: err.message });
  } finally {
    conn.release();
  }
});

// PUT - Actualizar paciente
router.put('/:id(\\d+)', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nombres, apellido_paterno, apellido_materno, fecha_nacimiento,
      id_genero, id_estado_civil, direccion, telefono, correo,
      grupo_sanguineo, factor_rh, contacto_emergencia_nombre, contacto_emergencia_telefono
    } = req.body;

    const [paciente] = await pool.query(
      'SELECT id_persona FROM paciente WHERE id_paciente = ?',
      [id]
    );

    if (paciente.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    const id_persona = paciente[0].id_persona;

    await pool.query(
      `UPDATE persona SET nombres = ?, apellido_paterno = ?, apellido_materno = ?,
        fecha_nacimiento = ?, id_genero = ?, id_estado_civil = ?, direccion = ?,
        telefono = ?, correo = ? WHERE id_persona = ?`,
      [nombres, apellido_paterno, apellido_materno || null, fecha_nacimiento,
       id_genero || 1, id_estado_civil || null, direccion || null, telefono || null,
       correo || null, id_persona]
    );

    await pool.query(
      `UPDATE paciente SET grupo_sanguineo = ?, factor_rh = ?,
        contacto_emergencia_nombre = ?, contacto_emergencia_telefono = ?
       WHERE id_paciente = ?`,
      [grupo_sanguineo || null, factor_rh || null, contacto_emergencia_nombre,
       contacto_emergencia_telefono, id]
    );

    res.json({ message: 'Paciente actualizado exitosamente' });
  } catch (err) {
    console.error('Error actualizando paciente:', err);
    res.status(500).json({ message: 'Error actualizando paciente', error: err.message });
  }
});

// PATCH - Dar de alta/baja
router.patch('/:id(\\d+)/baja', async (req, res) => {
  try {
    const { id } = req.params;
    const { activo } = req.body;

    await pool.query(
      'UPDATE paciente SET activo = ?, fecha_alta = NOW() WHERE id_paciente = ?',
      [activo ? 1 : 0, id]
    );

    res.json({ message: activo ? 'Paciente reactivado' : 'Paciente dado de baja' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error actualizando estado', error: err.message });
  }
});

export default router;
