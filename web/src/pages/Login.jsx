
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { login } from '../api';
import { useAuth } from '../auth/AuthContext';

export default function Login() {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const { setSession } = useAuth();

  async function onSubmit(e) {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      const j = await login({ login: loginId, password });
      setSession({ token: j.token, user: j.user });
      nav(loc.state?.from?.pathname || '/', { replace: true });
    } catch (e) { setErr(e.message || 'Usuario o contraseña incorrectos'); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2 gap-6">
      {/* Panel ilustración */}
      <aside className="
        hidden lg:flex items-center justify-center rounded-3xl p-10 relative overflow-hidden
        bg-gradient-to-br from-emerald-50 via-white to-lime-50
        dark:from-slate-800 dark:via-slate-900 dark:to-slate-800
      ">
        <div className="absolute -left-10 -top-10 w-72 h-72 rounded-full blur-3xl opacity-60
                        bg-emerald-100 dark:bg-emerald-900/50" />
        <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full blur-3xl opacity-60
                        bg-lime-100 dark:bg-lime-900/50" />
        <div className="relative max-w-md">
          <LogoMark className="w-16 h-16 mb-6" />
          <h2 className="text-3xl font-bold leading-tight text-emerald-900 dark:text-emerald-200">
            Tu nutrición, <span className="text-emerald-600 dark:text-emerald-300">bajo control</span>
          </h2>
          <p className="mt-3 text-emerald-800/80 dark:text-slate-300/90">
            Registra comidas, macros y progreso diario. Convierte tus hábitos en resultados sostenibles.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <StatCard label="Calorías" value="2,150" unit="kcal" />
            <StatCard label="Proteína" value="130" unit="g" />
            <StatCard label="Agua" value="1.8" unit="L" />
          </div>
          <NutritionSVG className="mt-10 w-full" />
        </div>
      </aside>

      {/* Formulario */}
      <main className="flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <LogoMini className="w-8 h-8" />
              <span className="text-2xl font-semibold text-emerald-900 dark:text-emerald-200">Healthy Nutrition Metter</span>
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Inicia sesión para continuar registrando tus datos nutricionales.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Email o usuario */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email o usuario</label>
              <div className="mt-1 relative group">
                <input
                  className="input input-icon-left w-full"
                  placeholder="ej. ana@correo.com o ana23"
                  value={loginId}
                  onChange={e => setLoginId(e.target.value)}
                  autoFocus
                />
                <span className="icon-left text-emerald-600 dark:text-emerald-400 group-focus-within:text-emerald-500" aria-hidden>
                  <UserIcon />
                </span>
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contraseña</label>
              <div className="mt-1 relative group">
                <input
                  className="input input-icon-left input-icon-right w-full"
                  placeholder="••••••••"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <span className="icon-left text-emerald-600 dark:text-emerald-400 group-focus-within:text-emerald-500" aria-hidden>
                  <LockIcon />
                </span>
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400"
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {err && (
              <div className="alert-error">{err}</div>
            )}

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <input type="checkbox" className="rounded text-emerald-600 focus:ring-emerald-500" />
                Recordarme
              </label>
              <Link to="#" className="text-sm text-emerald-700 hover:text-emerald-800 dark:text-emerald-300 dark:hover:text-emerald-200">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <p className="text-center text-sm mt-2">
              ¿No tienes cuenta? <Link to="/register" className="underline">Regístrate</Link>
            </p>
            <button
              className="btn btn-primary w-full h-11 disabled:opacity-60"
              disabled={loading || !loginId || !password}
            >
              {loading ? 'Entrando…' : 'Entrar'}
            </button>

            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              Consejo: empieza registrando tu desayuno para ver recomendaciones personalizadas.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

/* ---------- tiny UI bits ---------- */
function StatCard({ label, value, unit }) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white/70 backdrop-blur px-3 py-2
                    dark:border-emerald-900/40 dark:bg-slate-800/60">
      <div className="text-[11px] text-gray-500 dark:text-gray-400">{label}</div>
      <div className="text-emerald-700 dark:text-emerald-300 font-semibold">
        {value}<span className="text-[11px] text-gray-500 dark:text-gray-400 ml-1">{unit}</span>
      </div>
    </div>
  );
}

function LogoMark({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="g" x1="0" x2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#84cc16" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#g)" opacity="0.15" />
      <path d="M18 34c7-2 11-9 14-14 3 5 7 12 14 14-4 5-9 12-14 14-5-2-10-9-14-14z" fill="url(#g)" />
    </svg>
  );
}

function LogoMini({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 13c4-1 6-5 8-8 2 3 4 7 8 8-2 3-5 7-8 8-3-1-6-5-8-8z" fill="#10b981" />
    </svg>
  );
}

function NutritionSVG({ className = '' }) {
  return (
    <svg viewBox="0 0 560 220" className={className} aria-hidden>
      <g fill="none" stroke="#10b981" strokeWidth="2" opacity="0.8">
        <path d="M10 180 C 90 120, 170 220, 250 160 S 410 120, 550 170" />
      </g>
      <g>
        <circle cx="120" cy="120" r="36" fill="#a7f3d0" />
        <circle cx="210" cy="80" r="26" fill="#d9f99d" />
        <circle cx="310" cy="140" r="32" fill="#bbf7d0" />
        <rect x="380" y="80" width="48" height="48" rx="12" fill="#dcfce7" />
      </g>
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden>
      <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.33 0-8 2.17-8 5v1h16v-1c0-2.83-3.67-5-8-5Z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden>
      <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Zm-6 7v-2a1 1 0 0 1 2 0v2a1 1 0 0 1-2 0Zm3-7H10V7a2 2 0 1 1 4 0Z" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden>
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Zm11 4a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden>
      <path d="m3 3 18 18-1.41 1.41L16.73 19A12.38 12.38 0 0 1 12 21C5 21 1 12 1 12a22.28 22.28 0 0 1 7.09-7.73L1.59 4.41 3 3Zm8.73 8.73A2 2 0 0 0 12 10a2 2 0 0 0-.73 3.73ZM12 5c7 0 11 7 11 7a22.22 22.22 0 0 1-3.11 4.38l-1.44-1.44A12.74 12.74 0 0 0 20.89 12S17 6.5 12 6.5a10.91 10.91 0 0 0-3.43.57L7.25 5.75A12.83 12.83 0 0 1 12 5Z" />
    </svg>
  );
}
