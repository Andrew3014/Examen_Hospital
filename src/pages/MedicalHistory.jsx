import React, { useState, useEffect } from 'react';
import AppShell from '../components/AppShell';
import { patientApiService, catalogoApi } from '../services/hospitalApi';
import { useAuth } from '../context/AuthContext';

function patientAge(fechaNacimiento) {
  if (!fechaNacimiento) return '—';
  const d = new Date(fechaNacimiento);
  if (Number.isNaN(d.getTime())) return '—';
  const y = new Date().getFullYear() - d.getFullYear();
  return `${y} años`;
}

function isActive(p) {
  return p.activo === 1 || p.activo === true;
}

function fmtDate(d) {
  if (!d) return '—';
  const x = new Date(d);
  if (Number.isNaN(x.getTime())) return String(d).slice(0, 10);
  return x.toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
}

export default function MedicalHistory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [allPatients, setAllPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [alertas, setAlertas] = useState([]);
  const [historialFilas, setHistorialFilas] = useState([]);
  const [consultas, setConsultas] = useState([]);
  const [examenes, setExamenes] = useState([]);
  const { user } = useAuth();
  const [tiposAlerta, setTiposAlerta] = useState([]);
  const [tiposExamen, setTiposExamen] = useState([]);
  const [showAddAlert, setShowAddAlert] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [alertToDeactivate, setAlertToDeactivate] = useState(null);
  const [showAddExamen, setShowAddExamen] = useState(false);
  const [newAlert, setNewAlert] = useState({ id_tipo_alerta: '', descripcion: '' });
  const [newExamen, setNewExamen] = useState({ id_consulta: '', id_tipo_examen: '' });
  const [alertErrors, setAlertErrors] = useState({});
  const [examenErrors, setExamenErrors] = useState({});
  const [requestingExamen, setRequestingExamen] = useState(false);

  useEffect(() => {
    const loadPatients = async () => {
      try {
        setLoading(true);
        const patients = await patientApiService.getAllPatients();
        setAllPatients(patients || []);
      } catch (err) {
        console.error('Error cargando pacientes:', err);
        setAllPatients([]);
      } finally {
        setLoading(false);
      }
    };
    loadPatients();
  }, []);

  useEffect(() => {
    const loadTiposAlerta = async () => {
      try {
        const tipos = await patientApiService.getTiposAlerta();
        setTiposAlerta(tipos);
      } catch (err) {
        console.error('Error cargando tipos de alerta:', err);
      }
    };
    const loadTiposExamen = async () => {
      try {
        const tipos = await catalogoApi.getTiposExamen();
        setTiposExamen(tipos);
      } catch (err) {
        console.error('Error cargando tipos de examen:', err);
      }
    };
    loadTiposAlerta();
    loadTiposExamen();
  }, []);

  const handleAddAlert = async (e) => {
    e.preventDefault();
    setAlertErrors({});

    if (!newAlert.id_tipo_alerta || !newAlert.descripcion.trim()) {
      setAlertErrors({ general: 'Selecciona un tipo y escribe una descripción' });
      return;
    }

    try {
      await patientApiService.createAlerta(selectedPatient.id_paciente, newAlert);
      setNewAlert({ id_tipo_alerta: '', descripcion: '' });
      setShowAddAlert(false);

      // Recargar alertas
      const updatedAlertas = await patientApiService.getAlertas(selectedPatient.id_paciente);
      setAlertas(updatedAlertas);
    } catch (err) {
      console.error('Error creando alerta:', err);
      setAlertErrors({ general: 'Error al crear la alerta' });
    }
  };

  const handleDeactivateAlert = async (idAlerta) => {
    setAlertToDeactivate(idAlerta);
    setShowDeactivateModal(true);
  };

  const confirmDeactivateAlert = async () => {
    try {
      await patientApiService.deactivateAlerta(selectedPatient.id_paciente, alertToDeactivate);
      setShowDeactivateModal(false);
      setAlertToDeactivate(null);
      const updatedAlertas = await patientApiService.getAlertas(selectedPatient.id_paciente);
      setAlertas(updatedAlertas);
    } catch (err) {
      console.error('Error desactivando alerta:', err);
    }
  };

  const handleRequestExamen = async (e) => {
    e.preventDefault();
    setExamenErrors({});

    if (!newExamen.id_consulta || !newExamen.id_tipo_examen) {
      setExamenErrors({ general: 'Selecciona una consulta y un tipo de examen' });
      return;
    }

    setRequestingExamen(true);
    try {
      await patientApiService.solicitudExamen(selectedPatient.id_paciente, newExamen);
      setNewExamen({ id_consulta: '', id_tipo_examen: '' });
      setShowAddExamen(false);

      // Recargar exámenes
      const updatedExamenes = await patientApiService.getExamenesLaboratorio(selectedPatient.id_paciente);
      setExamenes(updatedExamenes);
    } catch (err) {
      console.error('Error solicitando examen:', err);
      setExamenErrors({ general: 'Error al solicitar el examen' });
    } finally {
      setRequestingExamen(false);
    }
  };
  useEffect(() => {
    if (!selectedPatient?.id_paciente) {
      setAlertas([]);
      setHistorialFilas([]);
      setConsultas([]);
      setExamenes([]);
      return;
    }
    const id = selectedPatient.id_paciente;
    let cancelled = false;
    (async () => {
      setDetailLoading(true);
      try {
        const [a, h, c, e] = await Promise.all([
          patientApiService.getAlertas(id),
          patientApiService.getHistorialMedico(id),
          patientApiService.getConsultas(id),
          patientApiService.getExamenesLaboratorio(id),
        ]);
        if (!cancelled) {
          setAlertas(Array.isArray(a) ? a : []);
          setHistorialFilas(Array.isArray(h) ? h : []);
          setConsultas(Array.isArray(c) ? c : []);
          setExamenes(Array.isArray(e) ? e : []);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setAlertas([]);
          setHistorialFilas([]);
          setConsultas([]);
          setExamenes([]);
        }
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedPatient?.id_paciente]);

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    const q = searchQuery.trim().toLowerCase();
    const results = allPatients.filter(
      (p) =>
        (p.numero_historial && p.numero_historial.includes(searchQuery)) ||
        (p.numero_documento && p.numero_documento.includes(searchQuery)) ||
        (p.nombres && p.nombres.toLowerCase().includes(q)) ||
        (p.apellido_paterno && `${p.nombres} ${p.apellido_paterno}`.toLowerCase().includes(q))
    );
    setSearchResults(results);
    setHasSearched(true);
    setSelectedPatient(null);
  };

  return (
    <AppShell title="Historial clínico">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Buscar paciente</h2>

            {loading && <p className="mt-3 text-sm text-slate-500">Cargando pacientes…</p>}

            <form onSubmit={handleSearch} className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Historial, documento o nombre
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                  placeholder="Búsqueda"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700 disabled:opacity-60"
              >
                Buscar
              </button>
            </form>

            {hasSearched && (
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Resultados ({searchResults.length})</h3>
                {searchResults.length === 0 ? (
                  <p className="text-sm text-slate-600">No se encontraron pacientes.</p>
                ) : (
                  <div className="space-y-2">
                    {searchResults.map((patient) => (
                      <button
                        key={patient.id_paciente}
                        type="button"
                        onClick={() => setSelectedPatient(patient)}
                        className={`w-full rounded-xl border-2 p-3 text-left transition ${
                          selectedPatient?.id_paciente === patient.id_paciente
                            ? 'border-teal-500 bg-teal-50/60'
                            : 'border-slate-200 hover:border-teal-300'
                        }`}
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {patient.nombres} {patient.apellido_paterno}
                        </p>
                        <p className="text-xs text-slate-600">{patient.numero_historial}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedPatient ? (
            <>
              {detailLoading && <p className="mb-4 text-sm text-slate-500">Cargando historial y alertas…</p>}

              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-slate-900">Datos del paciente</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Historial</p>
                    <p className="text-lg font-semibold text-slate-900">{selectedPatient.numero_historial}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Documento ({selectedPatient.tipo_documento || '—'})</p>
                    <p className="text-lg font-semibold text-slate-900">{selectedPatient.numero_documento}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 md:col-span-2">
                    <p className="text-xs text-slate-600">Nombre</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {selectedPatient.nombres} {selectedPatient.apellido_paterno} {selectedPatient.apellido_materno}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Edad</p>
                    <p className="text-lg font-semibold text-slate-900">{patientAge(selectedPatient.fecha_nacimiento)}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Género / estado civil</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {selectedPatient.genero || '—'} · {selectedPatient.estado_civil || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Grupo sanguíneo</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {selectedPatient.grupo_sanguineo || '—'}
                      {selectedPatient.factor_rh ? ` ${selectedPatient.factor_rh}` : ''}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Estado</p>
                    <p className={`text-lg font-semibold ${isActive(selectedPatient) ? 'text-emerald-600' : 'text-red-600'}`}>
                      {isActive(selectedPatient) ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Teléfono</p>
                    <p className="text-sm text-slate-900">{selectedPatient.telefono}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Correo</p>
                    <p className="text-sm text-slate-900">{selectedPatient.correo || '—'}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 md:col-span-2">
                    <p className="text-xs text-slate-600">Dirección</p>
                    <p className="text-sm text-slate-900">{selectedPatient.direccion || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-900">Alertas médicas</h2>
                  {(user?.rol === 'Administrador' || user?.rol === 'Médico') && (
                    <button
                      onClick={() => setShowAddAlert(!showAddAlert)}
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm"
                    >
                      {showAddAlert ? 'Cancelar' : 'Agregar Alerta'}
                    </button>
                  )}
                </div>

                {showAddAlert && (
                  <form onSubmit={handleAddAlert} className="mb-4 p-4 border border-teal-200 bg-teal-50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Alerta *</label>
                        <select
                          value={newAlert.id_tipo_alerta}
                          onChange={(e) => setNewAlert(prev => ({ ...prev, id_tipo_alerta: e.target.value }))}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        >
                          <option value="">Selecciona tipo</option>
                          {tiposAlerta.map(tipo => (
                            <option key={tipo.id_tipo_alerta} value={tipo.id_tipo_alerta}>
                              {tipo.nombre} ({tipo.prioridad})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Descripción *</label>
                        <textarea
                          value={newAlert.descripcion}
                          onChange={(e) => setNewAlert(prev => ({ ...prev, descripcion: e.target.value }))}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          rows="3"
                          placeholder="Describe la alerta médica..."
                        />
                      </div>
                    </div>
                    {alertErrors.general && <p className="text-red-500 text-sm mb-2">{alertErrors.general}</p>}
                    <button
                      type="submit"
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                    >
                      Guardar Alerta
                    </button>
                  </form>
                )}

                {alertas.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-600">
                    No hay alertas registradas. Los médicos pueden agregar alertas importantes aquí.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {alertas.map((a) => (
                      <li
                        key={a.id_alerta}
                        className="rounded-xl border border-amber-200/80 bg-amber-50/80 p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-amber-950">{a.tipo_alerta}</p>
                            <p className="text-xs text-amber-900">Prioridad: {a.prioridad}</p>
                            <p className="mt-2 text-sm text-slate-800">{a.descripcion}</p>
                            <p className="mt-1 text-xs text-slate-600">{fmtDate(a.fecha_registro)}</p>
                          </div>
                          {(user?.rol === 'Administrador' || user?.rol === 'Médico') && (
                            <button
                              onClick={() => handleDeactivateAlert(a.id_alerta)}
                              className="ml-4 px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                            >
                              Desactivar
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Modal para confirmar desactivación de alerta */}
              {showDeactivateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-8 max-w-sm mx-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Desactivar Alerta Médica</h3>
                    <p className="text-gray-700 mb-6">
                      ¿Estás seguro de que deseas desactivar esta alerta? La alerta seguirá existiendo en el historial pero no se mostrará como activa.
                    </p>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setShowDeactivateModal(false)}
                        className="flex-1 rounded-lg border border-gray-300 py-2 font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={confirmDeactivateAlert}
                        className="flex-1 rounded-lg bg-red-600 py-2 font-medium text-white hover:bg-red-700"
                      >
                        Confirmar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Historial médico (apertura)</h2>
                {historialFilas.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-600">Sin registros en historial_medico.</p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {historialFilas.map((h) => (
                      <li key={h.id_historial} className="rounded-lg border border-slate-200 p-3 text-sm">
                        <span className="text-slate-500">{fmtDate(h.fecha_apertura)}</span>
                        {h.observaciones_generales && (
                          <p className="mt-1 text-slate-800">{h.observaciones_generales}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Consultas registradas</h2>
                {consultas.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-600">Sin consultas registradas.</p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {consultas.map((c) => (
                      <li key={c.id_consulta} className="border-l-4 border-teal-500 pl-4">
                        <p className="font-medium text-slate-900">{fmtDate(c.fecha_consulta)}</p>
                        <p className="text-sm text-slate-600">
                          {c.medico_nombre} · {c.matricula_profesional}
                        </p>
                        <p className="mt-2 text-sm text-slate-800">
                          <strong>Diagnóstico:</strong> {c.diagnostico}
                        </p>
                        {c.tratamiento && (
                          <p className="mt-1 text-sm text-slate-700">
                            <strong>Tratamiento:</strong> {c.tratamiento}
                          </p>
                        )}
                        {c.observaciones && (
                          <p className="mt-1 text-sm text-slate-600">{c.observaciones}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-900">Exámenes de Laboratorio</h2>
                  {(user?.rol === 'Administrador' || user?.rol === 'Médico') && consultas.length > 0 && (
                    <button
                      onClick={() => setShowAddExamen(!showAddExamen)}
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm"
                    >
                      {showAddExamen ? 'Cancelar' : 'Solicitar Examen'}
                    </button>
                  )}
                </div>

                {showAddExamen && (
                  <form onSubmit={handleRequestExamen} className="mb-4 p-4 border border-teal-200 bg-teal-50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Consulta *</label>
                        <select
                          value={newExamen.id_consulta}
                          onChange={(e) => setNewExamen(prev => ({ ...prev, id_consulta: e.target.value }))}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        >
                          <option value="">Selecciona consulta</option>
                          {consultas.map(c => (
                            <option key={c.id_consulta} value={c.id_consulta}>
                              {fmtDate(c.fecha_consulta)} - {c.medico_nombre}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Examen *</label>
                        <select
                          value={newExamen.id_tipo_examen}
                          onChange={(e) => setNewExamen(prev => ({ ...prev, id_tipo_examen: e.target.value }))}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        >
                          <option value="">Selecciona tipo de examen</option>
                          {tiposExamen.map(tipo => (
                            <option key={tipo.id_tipo_examen} value={tipo.id_tipo_examen}>
                              {tipo.nombre}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {examenErrors.general && <p className="text-red-500 text-sm mb-2">{examenErrors.general}</p>}
                    <button
                      type="submit"
                      disabled={requestingExamen}
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-60"
                    >
                      {requestingExamen ? 'Solicitando...' : 'Solicitar Examen'}
                    </button>
                  </form>
                )}

                {examenes.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-600">Sin exámenes de laboratorio solicitados.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <th className="px-4 py-2 text-left font-medium text-slate-900">Tipo de Examen</th>
                          <th className="px-4 py-2 text-left font-medium text-slate-900">Fecha Solicitud</th>
                          <th className="px-4 py-2 text-left font-medium text-slate-900">Resultado</th>
                          <th className="px-4 py-2 text-left font-medium text-slate-900">Responsable</th>
                        </tr>
                      </thead>
                      <tbody>
                        {examenes.map((ex) => (
                          <tr key={ex.id_examen} className="border-b border-slate-100 hover:bg-slate-50/50">
                            <td className="px-4 py-2 text-slate-900">{ex.tipo_examen}</td>
                            <td className="px-4 py-2 text-slate-600">{fmtDate(ex.fecha_solicitud)}</td>
                            <td className="px-4 py-2 text-slate-600">{ex.resultado || '—'}</td>
                            <td className="px-4 py-2 text-slate-600">{ex.responsable || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}\n              </div>\n\n              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Contacto de emergencia</h2>
                <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50/80 p-4">
                  <p className="text-sm text-slate-600">Nombre</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedPatient.contacto_emergencia_nombre || '—'}</p>
                  <p className="mt-3 text-sm text-slate-600">Teléfono</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedPatient.contacto_emergencia_telefono || '—'}</p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-[24rem] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8">
              <div className="text-center text-slate-500">
                <p className="text-lg font-medium text-slate-700">Seleccione un paciente</p>
                <p className="mt-2 text-sm">Busque y elija un registro.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
