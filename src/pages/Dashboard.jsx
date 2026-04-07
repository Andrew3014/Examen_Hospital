import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { patientApiService, citaApiService } from '../services/hospitalApi';

const moduleStyles = [
  { ring: 'ring-brand-500/20', iconBg: 'from-brand-500 to-teal-600', hover: 'hover:border-brand-300' },
  { ring: 'ring-sky-500/20', iconBg: 'from-sky-500 to-blue-600', hover: 'hover:border-sky-300' },
  { ring: 'ring-amber-500/20', iconBg: 'from-amber-500 to-orange-600', hover: 'hover:border-amber-300' },
  { ring: 'ring-violet-500/20', iconBg: 'from-violet-500 to-purple-600', hover: 'hover:border-violet-300' },
  { ring: 'ring-rose-500/20', iconBg: 'from-rose-500 to-pink-600', hover: 'hover:border-rose-300' },
  { ring: 'ring-emerald-500/20', iconBg: 'from-emerald-500 to-green-600', hover: 'hover:border-emerald-300' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({ patients: null, citas: null, loading: true, error: false });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [patients, citas] = await Promise.all([
          patientApiService.getAllPatients().catch(() => null),
          citaApiService.getAllCitas().catch(() => null),
        ]);
        if (!cancelled) {
          setStats({
            patients: Array.isArray(patients) ? patients.length : null,
            citas: Array.isArray(citas) ? citas.length : null,
            loading: false,
            error: patients === null && citas === null,
          });
        }
      } catch {
        if (!cancelled) setStats((s) => ({ ...s, loading: false, error: true }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const modules = [
    { id: 1, titulo: 'Registro de pacientes', icono: '📋', ruta: '/register-patient', roles: ['Recepcionista', 'Administrador'] },
    { id: 2, titulo: 'Historial clínico', icono: '🔍', ruta: '/medical-history', roles: ['Médico', 'Recepcionista', 'Administrador'] },
    { id: 3, titulo: 'Agendar citas', icono: '📅', ruta: '/schedule-appointment', roles: ['Recepcionista', 'Administrador'] },
    { id: 4, titulo: 'Actualizar datos', icono: '✏️', ruta: '/update-patient', roles: ['Recepcionista', 'Administrador'] },
    { id: 5, titulo: 'Reportes', icono: '📊', ruta: '/reports', roles: ['Administrador'] },
    { id: 6, titulo: 'Laboratorio', icono: '🧪', ruta: '/lab-results', roles: ['Médico', 'Administrador'] },
  ];

  const filteredModules = modules.filter((m) => m.roles.includes(user?.rol));

  return (
    <AppShell title={`Hola, ${user?.nombre || 'usuario'}`} description="Elija un módulo para continuar." showBack={false}>
      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition hover:shadow-md">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br from-brand-100 to-teal-50 opacity-80 transition group-hover:scale-110" />
          <p className="relative text-xs font-bold uppercase tracking-wider text-slate-500">Módulos activos</p>
          <p className="relative mt-2 text-4xl font-bold text-brand-600">{filteredModules.length}</p>
        </div>
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition hover:shadow-md">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br from-sky-100 to-blue-50 opacity-80 transition group-hover:scale-110" />
          <p className="relative text-xs font-bold uppercase tracking-wider text-slate-500">Pacientes</p>
          <p className="relative mt-2 text-4xl font-bold text-slate-900">
            {stats.loading ? '…' : stats.error ? '—' : stats.patients}
          </p>
        </div>
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition hover:shadow-md">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br from-violet-100 to-purple-50 opacity-80 transition group-hover:scale-110" />
          <p className="relative text-xs font-bold uppercase tracking-wider text-slate-500">Citas</p>
          <p className="relative mt-2 text-4xl font-bold text-slate-900">
            {stats.loading ? '…' : stats.error ? '—' : stats.citas}
          </p>
        </div>
      </div>

      {stats.error && (
        <div className="mb-10 flex items-start gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/80 p-4 text-sm text-amber-950 shadow-sm">
          <span className="text-lg" aria-hidden>
            ⚠
          </span>
          <div>
            <p className="font-semibold">Sin conexión a la API</p>
            <p className="mt-0.5 text-amber-900/80">Inicie el backend (por ejemplo en el puerto 4000) y recargue.</p>
          </div>
        </div>
      )}

      <h2 className="mb-5 text-lg font-bold text-slate-800">Accesos rápidos</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredModules.map((modulo, i) => {
          const s = moduleStyles[i % moduleStyles.length];
          return (
            <button
              key={modulo.id}
              type="button"
              onClick={() => navigate(modulo.ruta)}
              className={`group flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-soft ring-2 ring-transparent transition hover:-translate-y-0.5 hover:shadow-md ${s.hover} hover:ring-2 ${s.ring}`}
            >
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${s.iconBg} text-2xl shadow-md transition group-hover:scale-105`}
              >
                {modulo.icono}
              </span>
              <span className="min-w-0 pt-1">
                <span className="block font-bold text-slate-900 group-hover:text-brand-800">{modulo.titulo}</span>
                <span className="mt-1 block text-xs font-medium text-slate-500">Abrir módulo →</span>
              </span>
            </button>
          );
        })}
      </div>
    </AppShell>
  );
}
