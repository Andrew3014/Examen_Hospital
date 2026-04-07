import React, { useState } from 'react';
import AppShell from '../components/AppShell';
import { patientApiService, citaApiService } from '../services/hospitalApi';

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function filterPatientsByRange(patients, startDate, endDate) {
  const start = new Date(startDate);
  const end = endOfDay(endDate);
  return (patients || []).filter((p) => {
    if (!p?.fecha_alta) return false;
    const t = new Date(p.fecha_alta);
    return t >= start && t <= end;
  });
}

function filterCitasByRange(citas, startDate, endDate) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = endOfDay(endDate);
  return (citas || []).filter((c) => {
    if (!c?.fecha_cita) return false;
    const t = new Date(c.fecha_cita);
    t.setHours(0, 0, 0, 0);
    return t >= start && t <= end;
  });
}

function aggregateCitas(citas) {
  const por_especialidad = {};
  const por_estado = {};
  (citas || []).forEach((a) => {
    const esp = a.especialidad || '—';
    const est = a.estado_cita || '—';
    por_especialidad[esp] = (por_especialidad[esp] || 0) + 1;
    por_estado[est] = (por_estado[est] || 0) + 1;
  });
  return { por_especialidad, por_estado };
}

export default function Reports() {
  const [reportType, setReportType] = useState('admissions');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const generateReport = async (e) => {
    e.preventDefault();
    setLoadError('');

    if (!startDate || !endDate) {
      setErrors({ date: 'Ambas fechas son requeridas' });
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setErrors({ date: 'La fecha de inicio no puede ser mayor que la fecha final' });
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      if (reportType === 'admissions') {
        const patients = await patientApiService.getAllPatients();
        const filtered = filterPatientsByRange(patients, startDate, endDate);
        setReportData({
          periodo: `${startDate} a ${endDate}`,
          total_pacientes: filtered.length,
          pacientes: filtered,
          fecha_generacion: new Date().toISOString(),
        });
      } else {
        const citas = await citaApiService.getAllCitas();
        const filtered = filterCitasByRange(citas, startDate, endDate);
        const { por_especialidad, por_estado } = aggregateCitas(filtered);
        setReportData({
          periodo: `${startDate} a ${endDate}`,
          total_citas: filtered.length,
          por_especialidad,
          por_estado,
          citas: filtered,
          fecha_generacion: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error(err);
      setLoadError('No se pudo cargar la información. Compruebe que el servidor API esté en ejecución.');
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const medicoLabel = (cita) =>
    cita.medico_nombre ||
    (cita.matricula_profesional ? `Mat. ${cita.matricula_profesional}` : `Médico #${cita.id_medico ?? '—'}`);

  return (
    <AppShell title="Reportes administrativos">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Filtros</h2>

            <form onSubmit={generateReport} className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Tipo</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                >
                  <option value="admissions">Admisiones</option>
                  <option value="appointments">Citas</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Desde</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Hasta</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>

              {errors.date && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errors.date}</div>
              )}

              {loadError && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{loadError}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-teal-600 py-2.5 font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Generando…' : 'Generar'}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-3">
          {reportData ? (
            <>
              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900">
                  {reportType === 'admissions' ? 'Admisiones' : 'Citas médicas'}
                </h2>
                {reportData.periodo && <p className="mt-1 text-slate-600">Período: {reportData.periodo}</p>}
              </div>

              {reportType === 'admissions' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-teal-100 bg-teal-50/80 p-4">
                        <p className="text-sm text-slate-600">Total período</p>
                        <p className="mt-2 text-3xl font-bold text-teal-700">{reportData.total_pacientes}</p>
                      </div>
                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/80 p-4">
                        <p className="text-sm text-slate-600">Activos</p>
                        <p className="mt-2 text-3xl font-bold text-emerald-700">
                          {reportData.pacientes.filter((p) => p.activo === 1 || p.activo === true).length}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-4">
                      <h3 className="font-semibold text-slate-900">Detalle</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-left text-sm font-semibold text-slate-900">
                            <th className="px-4 py-3">Historial</th>
                            <th className="px-4 py-3">Paciente</th>
                            <th className="px-4 py-3">Documento</th>
                            <th className="px-4 py-3">Teléfono</th>
                            <th className="px-4 py-3">Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.pacientes.map((patient) => (
                            <tr key={patient.id_paciente} className="border-b border-slate-100 hover:bg-slate-50/80">
                              <td className="px-4 py-3 text-sm">{patient.numero_historial}</td>
                              <td className="px-4 py-3 text-sm">
                                {patient.nombres} {patient.apellido_paterno}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-600">{patient.numero_documento}</td>
                              <td className="px-4 py-3 text-sm text-slate-600">{patient.telefono}</td>
                              <td className="px-4 py-3 text-sm">
                                <span
                                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                                    patient.activo === 1 || patient.activo === true
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {patient.activo === 1 || patient.activo === true ? 'Activo' : 'Inactivo'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {reportType === 'appointments' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <p className="text-sm text-slate-600">Total citas</p>
                    <p className="mt-2 text-3xl font-bold text-teal-700">{reportData.total_citas}</p>
                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/80 p-4">
                        <p className="text-sm font-medium text-slate-700">Por especialidad</p>
                        <div className="mt-2 space-y-1">
                          {Object.entries(reportData.por_especialidad).map(([spec, count]) => (
                            <p key={spec} className="text-sm">
                              {spec}: <strong>{count}</strong>
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl border border-amber-100 bg-amber-50/80 p-4">
                        <p className="text-sm font-medium text-slate-700">Por estado</p>
                        <div className="mt-2 space-y-1">
                          {Object.entries(reportData.por_estado).map(([state, count]) => (
                            <p key={state} className="text-sm">
                              {state}: <strong>{count}</strong>
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-4">
                      <h3 className="font-semibold text-slate-900">Detalle</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-left text-sm font-semibold text-slate-900">
                            <th className="px-4 py-3">Fecha</th>
                            <th className="px-4 py-3">Hora</th>
                            <th className="px-4 py-3">Médico</th>
                            <th className="px-4 py-3">Especialidad</th>
                            <th className="px-4 py-3">Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.citas.map((cita) => (
                            <tr key={cita.id_cita} className="border-b border-slate-100 hover:bg-slate-50/80">
                              <td className="px-4 py-3 text-sm">{String(cita.fecha_cita).slice(0, 10)}</td>
                              <td className="px-4 py-3 text-sm">{cita.hora_cita}</td>
                              <td className="px-4 py-3 text-sm">{medicoLabel(cita)}</td>
                              <td className="px-4 py-3 text-sm text-slate-600">{cita.especialidad}</td>
                              <td className="px-4 py-3 text-sm">
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                                  {cita.estado_cita}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[24rem] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
              <div>
                <p className="text-lg font-medium text-slate-700">Sin datos</p>
                <p className="mt-2 text-sm">Elija fechas y genere el reporte.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
