import api from './api';

export const patientApiService = {
  getAllPatients: async (query) => {
    const params = query ? { q: query } : {};
    const { data } = await api.get('/pacientes', { params });
    return data;
  },
  getPatient: async (id) => {
    const { data } = await api.get(`/pacientes/${id}`);
    return data;
  },
  createPatient: async (body) => {
    const { data } = await api.post('/pacientes', body);
    return data;
  },
  updatePatient: async (id, body) => {
    const { data } = await api.put(`/pacientes/${id}`, body);
    return data;
  },
  dischargePatient: async (id) => {
    const { data } = await api.patch(`/pacientes/${id}/dar-de-baja`);
    return data;
  },
  getAlertas: async (idPaciente) => {
    const { data } = await api.get(`/pacientes/${idPaciente}/alertas`);
    return data;
  },
  getHistorialMedico: async (idPaciente) => {
    const { data } = await api.get(`/pacientes/${idPaciente}/historial-medico`);
    return data;
  },
  getConsultas: async (idPaciente) => {
    const { data } = await api.get(`/pacientes/${idPaciente}/consultas`);
    return data;
  },
  getExamenesLaboratorio: async (idPaciente) => {
    const { data } = await api.get(`/pacientes/${idPaciente}/examenes-laboratorio`);
    return data;
  },
  getTiposAlerta: async () => {
    const { data } = await api.get('/pacientes/tipos-alerta');
    return data;
  },
  createAlerta: async (idPaciente, body) => {
    const { data } = await api.post(`/pacientes/${idPaciente}/alertas`, body);
    return data;
  },
  deactivateAlerta: async (idPaciente, idAlerta) => {
    const { data } = await api.patch(`/pacientes/${idPaciente}/alertas/${idAlerta}/desactivar`);
    return data;
  },
  solicitudExamen: async (idPaciente, body) => {
    const { data } = await api.post(`/pacientes/${idPaciente}/solicitar-examen`, body);
    return data;
  },
};

export const citaApiService = {
  getAllCitas: async () => {
    const { data } = await api.get('/citas');
    return data;
  },
  createCita: async (body) => {
    const { data } = await api.post('/citas', body);
    return data;
  },
};

export const catalogoApi = {
  getEspecialidades: async () => {
    const { data } = await api.get('/catalogos/especialidades');
    return data;
  },
  getMedicos: async (idEspecialidad) => {
    const params = idEspecialidad ? { id_especialidad: idEspecialidad } : {};
    const { data } = await api.get('/catalogos/medicos', { params });
    return data;
  },
  getHabitaciones: async () => {
    const { data } = await api.get('/catalogos/habitaciones');
    return data;
  },
  getHabitacionesDisponibles: async () => {
    const { data } = await api.get('/catalogos/habitaciones-disponibles');
    return data;
  },
  getTiposExamen: async () => {
    const { data } = await api.get('/catalogos/tipos-examen');
    return data;
  },
};
