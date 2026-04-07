import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { patientApiService, catalogoApi } from '../services/hospitalApi';

export default function RegisterPatient() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombres: '',
    apellido_paterno: '',
    apellido_materno: '',
    numero_documento: '',
    tipo_documento: 'CI',
    fecha_nacimiento: '',
    genero: '',
    estado_civil: '',
    telefono: '',
    correo: '',
    direccion: '',
    grupo_sanguineo: '',
    id_habitacion: '',
    contacto_emergencia_nombre: '',
    contacto_emergencia_telefono: ''
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [habitaciones, setHabitaciones] = useState([]);
  const [loadingHabitaciones, setLoadingHabitaciones] = useState(false);

  useEffect(() => {
    const loadHabitaciones = async () => {
      try {
        setLoadingHabitaciones(true);
        const data = await catalogoApi.getHabitacionesDisponibles();
        setHabitaciones(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error cargando habitaciones:', err);
        setHabitaciones([]);
      } finally {
        setLoadingHabitaciones(false);
      }
    };
    loadHabitaciones();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nombres.trim()) newErrors.nombres = 'El nombre es requerido';
    if (!formData.apellido_paterno.trim()) newErrors.apellido_paterno = 'El apellido paterno es requerido';
    if (!formData.numero_documento.trim()) newErrors.numero_documento = 'El número de documento es requerido';
    if (!formData.fecha_nacimiento) newErrors.fecha_nacimiento = 'La fecha de nacimiento es requerida';
    if (!formData.genero) newErrors.genero = 'El género es requerido';
    if (!formData.telefono.trim()) newErrors.telefono = 'El teléfono es requerido';
    if (!formData.contacto_emergencia_nombre.trim()) newErrors.contacto_emergencia_nombre = 'Nombre de contacto de emergencia es requerido';
    if (!formData.contacto_emergencia_telefono.trim()) newErrors.contacto_emergencia_telefono = 'Teléfono de emergencia es requerido';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const newPatient = await patientApiService.createPatient(formData);
      setSuccess(`Paciente registrado. Historial: ${newPatient.numero_historial}`);
      
      // Reset form
      setFormData({
        nombres: '',
        apellido_paterno: '',
        apellido_materno: '',
        numero_documento: '',
        tipo_documento: 'CI',
        fecha_nacimiento: '',
        genero: '',
        estado_civil: '',
        telefono: '',
        correo: '',
        direccion: '',
        grupo_sanguineo: '',
        id_habitacion: '',
        contacto_emergencia_nombre: '',
        contacto_emergencia_telefono: ''
      });

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      const msg = error?.response?.data?.message || error?.message;
      setErrors({ submit: msg ? String(msg) : 'Error al registrar el paciente' });
    }
  };

  return (
    <AppShell title="Registro de paciente">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
          
          {success && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
              ✓ {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Datos Personales */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                1. Datos Personales
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombres *</label>
                  <input
                    type="text"
                    name="nombres"
                    value={formData.nombres}
                    onChange={handleChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                      errors.nombres ? 'border-red-500' : 'border-slate-300'
                    }`}
                    placeholder="Ingrese el nombre"
                  />
                  {errors.nombres && <p className="text-red-500 text-sm mt-1">{errors.nombres}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Documento *</label>
                  <select
                    name="tipo_documento"
                    value={formData.tipo_documento}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    <option value="CI">Cédula de Identidad</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Número de Documento *</label>
                  <input
                    type="text"
                    name="numero_documento"
                    value={formData.numero_documento}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.numero_documento ? 'border-red-500' : 'border-slate-300'
                    }`}
                    placeholder="Ingrese número de documento"
                  />
                  {errors.numero_documento && <p className="text-red-500 text-sm mt-1">{errors.numero_documento}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Apellido Paterno *</label>
                  <input
                    type="text"
                    name="apellido_paterno"
                    value={formData.apellido_paterno}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.apellido_paterno ? 'border-red-500' : 'border-slate-300'
                    }`}
                    placeholder="Ingrese primer apellido"
                  />
                  {errors.apellido_paterno && <p className="text-red-500 text-sm mt-1">{errors.apellido_paterno}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Apellido Materno</label>
                  <input
                    type="text"
                    name="apellido_materno"
                    value={formData.apellido_materno}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Ingrese segundo apellido"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    name="fecha_nacimiento"
                    value={formData.fecha_nacimiento}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.fecha_nacimiento ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.fecha_nacimiento && <p className="text-red-500 text-sm mt-1">{errors.fecha_nacimiento}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Género *</label>
                  <select
                    name="genero"
                    value={formData.genero}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.genero ? 'border-red-500' : 'border-slate-300'
                    }`}
                  >
                    <option value="">Seleccione género</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                  {errors.genero && <p className="text-red-500 text-sm mt-1">{errors.genero}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado Civil</label>
                  <select
                    name="estado_civil"
                    value={formData.estado_civil}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    <option value="">Seleccione estado civil</option>
                    <option value="Soltero">Soltero</option>
                    <option value="Casado">Casado</option>
                    <option value="Divorciado">Divorciado</option>
                    <option value="Viudo">Viudo</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Datos de Contacto */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                2. Datos de Contacto
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono *</label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.telefono ? 'border-red-500' : 'border-slate-300'
                    }`}
                    placeholder="Ingrese teléfono"
                  />
                  {errors.telefono && <p className="text-red-500 text-sm mt-1">{errors.telefono}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Correo Electrónico</label>
                  <input
                    type="email"
                    name="correo"
                    value={formData.correo}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Ingrese correo"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                  <input
                    type="text"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Ingrese dirección completa"
                  />
                </div>
              </div>
            </div>

            {/* Datos Médicos */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                3. Datos Médicos
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Grupo Sanguíneo</label>
                  <select
                    name="grupo_sanguineo"
                    value={formData.grupo_sanguineo}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    <option value="">Seleccione grupo sanguíneo</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Habitación</label>
                  <select
                    name="id_habitacion"
                    value={formData.id_habitacion}
                    onChange={handleChange}
                    disabled={loadingHabitaciones}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:opacity-60"
                  >
                    <option value="">{loadingHabitaciones ? 'Cargando...' : 'Seleccione habitación (opcional)'}</option>
                    {habitaciones.map(hab => (
                      <option key={hab.id_habitacion} value={hab.id_habitacion}>
                        Habitación {hab.numero} (Piso {hab.piso}) - {hab.tipo}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Contacto Emergencia */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                4. Contacto de Emergencia
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                  <input
                    type="text"
                    name="contacto_emergencia_nombre"
                    value={formData.contacto_emergencia_nombre}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.contacto_emergencia_nombre ? 'border-red-500' : 'border-slate-300'
                    }`}
                    placeholder="Nombre del contacto"
                  />
                  {errors.contacto_emergencia_nombre && (
                    <p className="text-red-500 text-sm mt-1">{errors.contacto_emergencia_nombre}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono *</label>
                  <input
                    type="tel"
                    name="contacto_emergencia_telefono"
                    value={formData.contacto_emergencia_telefono}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      errors.contacto_emergencia_telefono ? 'border-red-500' : 'border-slate-300'
                    }`}
                    placeholder="Teléfono del contacto"
                  />
                  {errors.contacto_emergencia_telefono && (
                    <p className="text-red-500 text-sm mt-1">{errors.contacto_emergencia_telefono}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Form Errors */}
            {errors.submit && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                {errors.submit}
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700"
              >
                Registrar Paciente
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-400 transition duration-200"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
    </AppShell>
  );
}
