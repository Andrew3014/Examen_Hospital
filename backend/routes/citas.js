import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

// GET - Listar citas (simplificado para examen mínimo)
router.get('/', async (req, res) => {
  try {
    res.json([]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error listando citas',
      error: error.message,
    });
  }
});

// POST - Crear cita (placeholder)
router.post('/', async (req, res) => {
  try {
    const { id_paciente, id_medico, fecha_cita, hora_cita, motivo } = req.body;

    if (!id_paciente || !fecha_cita || !hora_cita) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    res.status(201).json({ 
      message: 'Cita creada (módulo en desarrollo)',
      id_cita: 1,
      id_paciente
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error creando cita',
      error: error.message,
    });
  }
});

export default router;
