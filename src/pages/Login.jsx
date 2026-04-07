import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { label: 'Administrador', usuario: 'admin', contrasena: 'admin123', tone: 'from-violet-500 to-purple-600' },
  { label: 'Recepción', usuario: 'recepcionista', contrasena: '123456', tone: 'from-brand-500 to-teal-600' },
  { label: 'Médico', usuario: 'doctor', contrasena: '123456', tone: 'from-sky-500 to-cyan-600' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'No se pudo iniciar sesión');
    }
  };

  const handleQuickLogin = (u) => {
    setUsername(u.usuario);
    setPassword(u.contrasena);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-app-mesh">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-10 lg:flex-row lg:items-center lg:gap-12 lg:px-8">
        <div className="mb-10 flex-1 text-center lg:mb-0 lg:text-left">
          <div className="mb-6 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-sm lg:mb-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-lg">🏥</span>
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-200/90">Portal institucional</p>
              <p className="text-sm font-medium text-slate-300">Gestión unificada de admisión</p>
            </div>
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
            Cuidamos datos,
            <span className="block bg-gradient-to-r from-teal-200 to-cyan-300 bg-clip-text text-transparent">
              cuidamos personas
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-slate-400 lg:mx-0 lg:max-w-lg">
            Acceso seguro para personal autorizado. Pacientes, citas e historial conectados a su base MySQL.
          </p>
        </div>

        <div className="w-full flex-1 lg:max-w-md">
          <div className="rounded-3xl border border-white/10 bg-white/[0.08] p-1 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <div className="rounded-[1.35rem] bg-slate-900/60 p-8 sm:p-9">
              <h2 className="text-center text-xl font-bold text-white">Iniciar sesión</h2>
              <p className="mt-1 text-center text-sm text-slate-400">Ingrese sus credenciales</p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="user" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Usuario
                  </label>
                  <input
                    id="user"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white placeholder:text-slate-600 focus:border-brand-400/50 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                    placeholder="ej. admin"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="pass" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Contraseña
                  </label>
                  <input
                    id="pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white placeholder:text-slate-600 focus:border-brand-400/50 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                    placeholder="••••••••"
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-red-400/20 bg-red-950/50 px-4 py-3 text-sm text-red-200">{error}</div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 py-3.5 text-base font-bold text-white shadow-glow transition hover:from-brand-400 hover:to-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Conectando…' : 'Entrar al sistema'}
                </button>
              </form>

              <div className="mt-8 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => setShowCredentials(!showCredentials)}
                  className="w-full text-center text-sm font-semibold text-brand-300 transition hover:text-brand-200"
                >
                  {showCredentials ? 'Ocultar cuentas de prueba' : 'Ver cuentas de prueba'}
                </button>

                {showCredentials && (
                  <div className="mt-4 space-y-3">
                    {demoAccounts.map((row) => (
                      <button
                        key={row.usuario}
                        type="button"
                        onClick={() => handleQuickLogin(row)}
                        className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-slate-950/40 p-3 text-left transition hover:border-white/20 hover:bg-slate-900/60"
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${row.tone} text-sm font-bold text-white shadow-md`}
                        >
                          {row.label.charAt(0)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-white">{row.label}</p>
                          <p className="truncate text-xs text-slate-400">
                            {row.usuario} · {row.contrasena}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">La sesión se guarda solo en este navegador.</p>
        </div>
      </div>
    </div>
  );
}
