import React, { useState, useEffect } from 'react';
import AppShell from '../components/AppShell';
import { patientApiService } from '../services/hospitalApi';

function fmtDate(d) {
  if (!d) return '—';
  const x = new Date(d);
  if (Number.isNaN(x.getTime())) return String(d).slice(0, 16);
  return x.toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
}

export default function LabResults() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [examenes, setExamenes] = useState([]);
  const [examLoading, setExamLoading] = useState(false);

  useEffect(() => {
    if (!selectedPatient?.id_paciente) {
      setExamenes([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setExamLoading(true);
      try {
        const rows = await patientApiService.getExamenesLaboratorio(selectedPatient.id_paciente);
        if (!cancelled) setExamenes(Array.isArray(rows) ? rows : []);
      } catch (e) {
        console.error(e);
        if (!cancelled) setExamenes([]);
      } finally {
        if (!cancelled) setExamLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedPatient?.id_paciente]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError('');
    try {
      const results = await patientApiService.getAllPatients(searchQuery.trim());
      setSearchResults(Array.isArray(results) ? results : []);
      setHasSearched(true);
      setSelectedPatient(null);
    } catch (err) {
      console.error(err);
      setError('No se pudo buscar. Verifique la API.');
      setSearchResults([]);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell title="Resultados de laboratorio">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Buscar paciente</h2>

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

              {error && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700 disabled:opacity-60"
              >
                {loading ? 'Buscando…' : 'Buscar'}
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
              <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Paciente</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Nombre</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {selectedPatient.nombres} {selectedPatient.apellido_paterno}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Historial</p>
                    <p className="text-sm font-semibold text-slate-900">{selectedPatient.numero_historial}</p>
                  </div>
                </div>
              </div>

              {examLoading && <p className="mb-4 text-sm text-slate-500">Cargando exámenes…</p>}

              {examenes.length > 0 ? (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-slate-900">Exámenes</h2>
                  {examenes.map((ex) => (
                    <div
                      key={ex.id_examen}
                      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
                    >
                      <div className="bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-3 text-white">
                        <h3 className="font-semibold">{ex.tipo_examen}</h3>
                      </div>
                      <div className="space-y-3 p-5">
                        <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                          <div>
                            <p className="text-xs font-medium text-slate-500">Solicitud</p>
                            <p>{fmtDate(ex.fecha_solicitud)}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-500">Resultado</p>
                            <p>{ex.fecha_resultado ? fmtDate(ex.fecha_resultado) : 'Pendiente'}</p>
                          </div>
                        </div>
                        {ex.resultado && (
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-3 text-sm text-emerald-900">
                            {ex.resultado}
                          </div>
                        )}
                        {ex.responsable && (
                          <p className="text-sm text-slate-600">
                            <span className="font-medium">Responsable:</span> {ex.responsable}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                !examLoading && (
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
                    <p className="text-lg font-semibold text-slate-900">Sin exámenes</p>
                    <p className="mt-2 text-sm text-slate-600">No hay exámenes vinculados a consultas de este paciente.</p>
                  </div>
                )
              )}
            </>
          ) : (
            <div className="flex min-h-[20rem] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8">
              <div className="text-center text-slate-500">
                <p className="text-lg font-medium text-slate-700">Seleccione un paciente</p>
                <p className="mt-2 text-sm">Busque a la izquierda y elija un registro.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
