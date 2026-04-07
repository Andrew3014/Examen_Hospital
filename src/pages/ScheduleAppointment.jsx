import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { patientApiService, citaApiService, catalogoApi } from '../services/hospitalApi';

export default function ScheduleAppointment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [motivo, setMotivo] = useState('');
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setCatalogLoading(true);
        const esp = await catalogoApi.getEspecialidades();
        if (!cancelled) setEspecialidades(Array.isArray(esp) ? esp : []);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setCatalogLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedSpecialtyId) {
      setMedicos([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await catalogoApi.getMedicos(selectedSpecialtyId);
        if (!cancelled) setMedicos(Array.isArray(list) ? list : []);
      } catch (e) {
        console.error(e);
        if (!cancelled) setMedicos([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedSpecialtyId]);

  const selectedDoctorRow = medicos.find((m) => String(m.id_medico) === String(selectedDoctor));

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await patientApiService.getAllPatients(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Error buscando pacientes:', error);
      setSearchResults([]);
    }
  };

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
    setSearchQuery('');
    setSearchResults([]);
    setStep(2);
  };

  const handleContinueClinician = () => {
    if (!selectedSpecialtyId || !selectedDoctor || !appointmentDate || !appointmentTime) {
      setErrors({
        appointment: 'Todos los campos son requeridos',
      });
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleScheduleAppointment = async (e) => {
    e.preventDefault();

    if (!motivo.trim()) {
      setErrors({ motivo: 'El motivo es requerido' });
      return;
    }

    if (!selectedDoctor || !selectedPatient) {
      setErrors({ submit: 'Debe seleccionar paciente y médico antes de continuar' });
      return;
    }

    try {
      await citaApiService.createCita({
        id_paciente: selectedPatient.id_paciente,
        id_medico: Number(selectedDoctor),
        id_estado_cita: 1,
        fecha_cita: appointmentDate,
        hora_cita: appointmentTime,
        motivo,
      });

      setSuccess('Cita agendada exitosamente. Será redirigido al panel…');

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error al agendar la cita:', error);
      const msg = error?.response?.data?.message;
      setErrors({ submit: msg ? String(msg) : 'Error al agendar la cita' });
    }
  };

  return (
    <AppShell title="Agendar cita médica">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full transition ${s <= step ? 'bg-teal-600' : 'bg-slate-200'}`}
            />
          ))}
        </div>

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            ✓ {success}
          </div>
        )}

        {step === 1 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Paso 1: Buscar paciente</h2>

            <form onSubmit={handleSearch} className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Historial, documento o nombre
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                    placeholder="Búsqueda"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-600 px-6 py-2 font-medium text-white transition hover:bg-teal-700"
                  >
                    Buscar
                  </button>
                </div>
              </div>
            </form>

            {searchResults.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Resultados ({searchResults.length})</h3>
                <div className="space-y-2">
                  {searchResults.map((patient) => (
                    <button
                      key={patient.id_paciente}
                      type="button"
                      onClick={() => handleSelectPatient(patient)}
                      className="w-full rounded-xl border border-slate-200 p-4 text-left transition hover:border-teal-400 hover:bg-teal-50/60"
                    >
                      <p className="font-medium text-slate-900">
                        {patient.nombres} {patient.apellido_paterno}
                      </p>
                      <p className="text-sm text-slate-600">
                        Historial: {patient.numero_historial} | Doc: {patient.numero_documento}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Paso 2: Datos de la cita</h2>

            <div className="mt-4 space-y-4">
              <div className="mb-6 rounded-xl border border-teal-100 bg-teal-50/80 p-4">
                <p className="text-sm text-slate-600">Paciente seleccionado</p>
                <p className="font-semibold text-slate-900">
                  {selectedPatient?.nombres} {selectedPatient?.apellido_paterno}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Especialidad *</label>
                <select
                  value={selectedSpecialtyId}
                  onChange={(e) => {
                    setSelectedSpecialtyId(e.target.value);
                    setSelectedDoctor('');
                  }}
                  disabled={catalogLoading}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-60"
                >
                  <option value="">{catalogLoading ? 'Cargando…' : 'Seleccione especialidad'}</option>
                  {especialidades.map((spec) => (
                    <option key={spec.id_especialidad} value={spec.id_especialidad}>
                      {spec.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {selectedSpecialtyId && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Médico *</label>
                  <select
                    value={selectedDoctor}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                  >
                    <option value="">Seleccione médico</option>
                    {medicos.map((doctor) => (
                      <option key={doctor.id_medico} value={doctor.id_medico}>
                        {doctor.nombre_completo} ({doctor.matricula_profesional})
                      </option>
                    ))}
                  </select>
                  {medicos.length === 0 && (
                    <p className="mt-1 text-xs text-amber-700">No hay médicos en esta especialidad en la base de datos.</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Fecha *</label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Hora *</label>
                  <input
                    type="time"
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                  />
                </div>
              </div>

              {errors.appointment && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errors.appointment}</div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setSelectedPatient(null);
                  }}
                  className="flex-1 rounded-lg bg-slate-200 py-2 font-medium text-slate-800 transition hover:bg-slate-300"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={handleContinueClinician}
                  className="flex-1 rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700"
                >
                  Continuar
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Paso 3: Confirmar</h2>

            <form onSubmit={handleScheduleAppointment} className="space-y-4">
              <div className="space-y-2 rounded-xl border border-teal-100 bg-teal-50/80 p-4">
                <div>
                  <p className="text-xs text-slate-600">Paciente</p>
                  <p className="font-semibold text-slate-900">
                    {selectedPatient?.nombres} {selectedPatient?.apellido_paterno}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-600">Médico</p>
                  <p className="font-semibold text-slate-900">
                    {selectedDoctorRow?.nombre_completo || '—'} ({selectedDoctorRow?.matricula_profesional || '—'})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-600">Fecha y hora</p>
                  <p className="font-semibold text-slate-900">
                    {appointmentDate} · {appointmentTime}
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Motivo *</label>
                <textarea
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                    errors.motivo ? 'border-red-500' : 'border-slate-300'
                  }`}
                  placeholder="Motivo de la consulta"
                  rows={4}
                />
                {errors.motivo && <p className="mt-1 text-sm text-red-600">{errors.motivo}</p>}
              </div>

              {errors.submit && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errors.submit}</div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 rounded-lg bg-slate-200 py-2 font-medium text-slate-800 transition hover:bg-slate-300"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-emerald-600 py-2 font-medium text-white transition hover:bg-emerald-700"
                >
                  Confirmar cita
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
