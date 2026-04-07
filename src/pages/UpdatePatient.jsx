import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { patientApiService } from '../services/hospitalApi';
import { useAuth } from '../context/AuthContext';

export default function UpdatePatient() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const { user } = useAuth();
  const [isBirthDateLocked, setIsBirthDateLocked] = useState(true);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [dischargingPatient, setDischargingPatient] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    try {
      const results = await patientApiService.getAllPatients(searchQuery);
      setSearchResults(results);
      setHasSearched(true);
    } catch (error) {
      console.error('Error buscando pacientes:', error);
      setSearchResults([]);
      setHasSearched(true);
    }
  };

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
    setFormData(patient);
    setSuccess('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'fecha_nacimiento' && isBirthDateLocked) {
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nombres?.trim()) newErrors.nombres = 'El nombre es requerido';
    if (!formData.apellido_paterno?.trim()) newErrors.apellido_paterno = 'El apellido paterno es requerido';
    if (!formData.telefono?.trim()) newErrors.telefono = 'El teléfono es requerido';
    if (!isBirthDateLocked && !formData.fecha_nacimiento?.trim()) newErrors.fecha_nacimiento = 'La fecha de nacimiento es requerida';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await patientApiService.updatePatient(selectedPatient.id_paciente, formData);
      setSuccess('✓ Datos actualizados correctamente');

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error actualizando paciente:', error);
      setErrors({ submit: 'Error al actualizar los datos' });
    }
  };

  const handleDischargePatient = async () => {
    setDischargingPatient(true);
    try {
      await patientApiService.dischargePatient(selectedPatient.id_paciente);
      setSuccess('✓ Paciente dado de baja exitosamente');
      setShowDischargeModal(false);

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error dando de baja paciente:', error);
      setErrors({ submit: 'Error al dar de baja al paciente' });
    } finally {
      setDischargingPatient(false);
    }
  };

  return (
    <AppShell title="Actualizar paciente">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          
          {/* Search Section */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Buscar Paciente</h2>
              
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de Historial, CI o Nombre
                  </label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Ingrese búsqueda"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700"
                >
                  Buscar
                </button>
              </form>

              {/* Search Results */}
              {hasSearched && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Resultados ({searchResults.length})
                  </h3>
                  
                  {searchResults.length === 0 ? (
                    <p className="text-gray-600 text-sm">No se encontraron pacientes</p>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.map(patient => (
                        <button
                          key={patient.id_paciente}
                          onClick={() => handleSelectPatient(patient)}
                          className={`w-full text-left p-3 rounded-lg border-2 transition ${
                            selectedPatient?.id_paciente === patient.id_paciente
                              ? 'border-teal-500 bg-teal-50/70'
                              : 'border-slate-200 hover:border-teal-300'
                          }`}
                        >
                          <p className="font-medium text-gray-900 text-sm">
                            {patient.nombres} {patient.apellido_paterno}
                          </p>
                          <p className="text-xs text-gray-600">{patient.numero_historial}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-2">
            {selectedPatient ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">
                  Editar Datos de {selectedPatient.nombres} {selectedPatient.apellido_paterno}
                </h2>
                
                {success && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
                    {success}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Personal Information */}
                  <div>
                    <h3 className="text-md font-semibold text-gray-900 mb-4 pb-2 border-b">
                      Información Personal
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nombres *</label>
                        <input
                          type="text"
                          name="nombres"
                          value={formData.nombres}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                            errors.nombres ? 'border-red-500' : 'border-slate-300'
                          }`}
                        />
                        {errors.nombres && <p className="text-red-500 text-sm mt-1">{errors.nombres}</p>}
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
                        />
                        {errors.apellido_paterno && <p className="text-red-500 text-sm mt-1">{errors.apellido_paterno}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Apellido Materno</label>
                        <input
                          type="text"
                          name="apellido_materno"
                          value={formData.apellido_materno || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Género</label>
                        <select
                          name="genero"
                          value={formData.genero || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        >
                          <option value="">Seleccione género</option>
                          <option value="Masculino">Masculino</option>
                          <option value="Femenino">Femenino</option>
                          <option value="Otro">Otro</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Estado Civil</label>
                        <select
                          name="estado_civil"
                          value={formData.estado_civil || ''}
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
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Nacimiento {isBirthDateLocked && '(bloqueada)'}</label>
                        <input
                          type="date"
                          name="fecha_nacimiento"
                          value={formData.fecha_nacimiento || ''}
                          onChange={handleChange}
                          disabled={isBirthDateLocked}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                            isBirthDateLocked ? 'bg-gray-100 cursor-not-allowed' : ''
                          } ${errors.fecha_nacimiento ? 'border-red-500' : 'border-slate-300'}`}
                        />
                        {errors.fecha_nacimiento && <p className="text-red-500 text-sm mt-1">{errors.fecha_nacimiento}</p>}
                      </div>
                    </div>
                    {(user?.rol === 'Administrador' || user?.rol === 'Recepcionista') && (
                        <button
                          type="button"
                          onClick={() => setIsBirthDateLocked(false)}
                          disabled={!isBirthDateLocked}
                          className="mt-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                          >
                            Corregir
                          </button>
                      )}
                  </div>

                  {/* Contact Information */}
                  <div>
                    <h3 className="text-md font-semibold text-gray-900 mb-4 pb-2 border-b">
                      Datos de Contacto
                    </h3>
                    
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
                        />
                        {errors.telefono && <p className="text-red-500 text-sm mt-1">{errors.telefono}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Correo</label>
                        <input
                          type="email"
                          name="correo"
                          value={formData.correo || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                        <input
                          type="text"
                          name="direccion"
                          value={formData.direccion || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Medical Information */}
                  <div>
                    <h3 className="text-md font-semibold text-gray-900 mb-4 pb-2 border-b">
                      Datos Médicos
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Grupo Sanguíneo</label>
                        <select
                          name="grupo_sanguineo"
                          value={formData.grupo_sanguineo || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        >
                          <option value="">Seleccione grupo</option>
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
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div>
                    <h3 className="text-md font-semibold text-gray-900 mb-4 pb-2 border-b">
                      Contacto de Emergencia
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nombre</label>
                        <input
                          type="text"
                          name="contacto_emergencia_nombre"
                          value={formData.contacto_emergencia_nombre || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                        <input
                          type="tel"
                          name="contacto_emergencia_telefono"
                          value={formData.contacto_emergencia_telefono || ''}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {errors.submit && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                      {errors.submit}
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex gap-4 pt-4 border-t">
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700"
                    >
                      Guardar Cambios
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-400 transition"
                    >
                      Cancelar
                    </button>
                  </div>

                  {/* Discharge Button */}
                  <div className="pt-4 border-t">
                    <button
                      type="button"
                      onClick={() => setShowDischargeModal(true)}
                      className="w-full rounded-lg bg-red-600 py-2 font-medium text-white transition hover:bg-red-700"
                    >
                      Dar de Baja a Paciente
                    </button>
                  </div>
                </form>

                {/* Discharge Modal */}
                {showDischargeModal && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-sm mx-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirmar Baja de Paciente</h3>
                      <p className="text-gray-700 mb-6">
                        ¿Estás seguro de que deseas dar de baja a <strong>{selectedPatient.nombres} {selectedPatient.apellido_paterno}</strong>?
                      </p>
                      <p className="text-sm text-gray-600 mb-6">
                        Los datos del paciente seguirán existiendo en el sistema para consulta posterior.
                      </p>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => setShowDischargeModal(false)}
                          disabled={dischargingPatient}
                          className="flex-1 rounded-lg border border-gray-300 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleDischargePatient}
                          disabled={dischargingPatient}
                          className="flex-1 rounded-lg bg-red-600 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {dischargingPatient ? 'Procesando...' : 'Confirmar Baja'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-96 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8">
                <div className="text-center text-slate-500">
                  <p className="text-lg font-medium text-slate-700">Seleccione un paciente</p>
                  <p className="mt-2 text-sm">Busque a la izquierda y elija un registro para editar.</p>
                </div>
              </div>
            )}
          </div>
        </div>
    </AppShell>
  );
}
