import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { register, login } from '../api';
import { useAuth } from '../auth/AuthContext';

// Reutiliza tus iconos si ya los tienes importados en otro archivo
function UserIcon(){ return (<svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.33 0-8 2.17-8 5v1h16v-1c0-2.83-3.67-5-8-5Z"/></svg>); }
function MailIcon(){ return (<svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5L4 8V6l8 5 8-5Z"/></svg>); }
function LockIcon(){ return (<svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Zm-6 7v-2a1 1 0 0 1 2 0v2a1 1 0 0 1-2 0Zm3-7H10V7a2 2 0 1 1 4 0Z"/></svg>); }

export default function Register(){
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const { setSession } = useAuth();

  const valid = (password && password.length >= 6 && password === confirm && email && username && nombre);

  async function onSubmit(e){
    e.preventDefault();
    if (!valid) return;
    setErr(''); setLoading(true);
    try{
      await register({ username, email, nombre, password });
      // Login automático usando email o username (tu /login acepta ambos)
      const j = await login({ login: email || username, password });
      setSession({ token: j.token, user: j.user });
      nav(loc.state?.from?.pathname || '/', { replace:true });
    }catch(e){ setErr(e.message || 'No se pudo registrar'); }
    finally{ setLoading(false); }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2 gap-6">
      {/* panel ilustración igual al de Login (puedes extraerlo a un componente si quieres) */}
      <aside className="hidden lg:flex items-center justify-center rounded-3xl p-10 relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-lime-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
        <div className="absolute -left-10 -top-10 w-72 h-72 rounded-full blur-3xl opacity-60 bg-emerald-100 dark:bg-emerald-900/50" />
        <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full blur-3xl opacity-60 bg-lime-100 dark:bg-lime-900/50" />
        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold leading-tight text-emerald-900 dark:text-emerald-200">
            Crea tu cuenta
          </h2>
          <p className="mt-3 text-emerald-800/80 dark:text-slate-300/90">
            Empieza a registrar comidas, macros y agua. ¡Bienvenido!
          </p>
        </div>
      </aside>

      {/* formulario */}
      <main className="flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-semibold text-emerald-900 dark:text-emerald-200 mb-6">Registro</h1>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre</label>
              <input className="input w-full" placeholder="Tu nombre" value={nombre} onChange={e=>setNombre(e.target.value)} />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <div className="mt-1 relative group">
                <input className="input input-icon-left w-full" placeholder="tucorreo@dominio.com" value={email} onChange={e=>setEmail(e.target.value)} type="email" />
                <span className="icon-left text-emerald-600 dark:text-emerald-400" aria-hidden><MailIcon/></span>
              </div>
            </div>

            {/* Usuario */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Usuario</label>
              <div className="mt-1 relative group">
                <input className="input input-icon-left w-full" placeholder="usuario" value={username} onChange={e=>setUsername(e.target.value)} />
                <span className="icon-left text-emerald-600 dark:text-emerald-400" aria-hidden><UserIcon/></span>
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contraseña</label>
              <div className="mt-1 relative group">
                <input className="input input-icon-left w-full" placeholder="Mínimo 6 caracteres" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
                <span className="icon-left text-emerald-600 dark:text-emerald-400" aria-hidden><LockIcon/></span>
              </div>
            </div>

            {/* Confirmación */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirmar contraseña</label>
              <div className="mt-1 relative group">
                <input className="input input-icon-left w-full" placeholder="Repite la contraseña" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} />
                <span className="icon-left text-emerald-600 dark:text-emerald-400" aria-hidden><LockIcon/></span>
              </div>
              {password && confirm && password !== confirm && (
                <p className="text-xs text-red-500 mt-1">Las contraseñas no coinciden.</p>
              )}
            </div>

            {err && <div className="alert-error">{err}</div>}

            <button className="btn btn-primary w-full h-11 disabled:opacity-60" disabled={!valid || loading}>
              {loading ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>

            <p className="text-center text-sm mt-2">
              ¿Ya tienes cuenta? <Link to="/login" className="underline">Inicia sesión</Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
