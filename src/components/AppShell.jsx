import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AppShell({ title, description, showBack = true, children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[var(--app-bg)]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-soft backdrop-blur-lg">
        <div className="h-1 bg-gradient-to-r from-brand-500 via-cyan-500 to-brand-600" aria-hidden />
        <div className="container-hospital flex flex-wrap items-center justify-between gap-3 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-bold text-white shadow-md shadow-brand-500/25 ring-4 ring-brand-500/10"
              aria-hidden
            >
              +
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-slate-900">Hospital público</p>
              <p className="truncate text-xs font-medium text-slate-500">Admisión y registro clínico</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/90 py-1 pl-1 pr-3 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white">
                {(user?.nombre || '?').charAt(0).toUpperCase()}
              </span>
              <div className="hidden text-left sm:block">
                <p className="max-w-[140px] truncate text-xs font-semibold text-slate-900">{user?.nombre}</p>
                <p className="text-[11px] font-medium text-brand-700">{user?.rol}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-slate-200/60 bg-gradient-to-b from-white to-slate-50/80">
        <div className="container-hospital py-8">
          {showBack && (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 hover:text-brand-800"
            >
              <span className="text-lg leading-none" aria-hidden>
                ←
              </span>
              Volver al panel
            </button>
          )}
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-base text-slate-600">{description}</p>}
        </div>
      </div>

      <main className="container-hospital py-8 pb-16">{children}</main>
    </div>
  );
}
