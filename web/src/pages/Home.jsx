import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';

// Si ya tienes helpers de sesión, úsalos.
// Adáptalo a tu proyecto (ruta real de helpers).
const API_ROOT = import.meta.env.VITE_API_URL || 'http://localhost:4500/api';

function getUserSafe(){
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}
function clearSession(){
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Utilidad de clases
const cx = (...c) => c.filter(Boolean).join(' ');

export default function Home(){
  const [modsRaw, setModsRaw] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const [q, setQ] = useState('');
  const [view, setView] = useState('list'); // por defecto como tu captura
  const user = getUserSafe();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    apiFetch(`${API_ROOT}/`)
      .then(r => r.json())
      .then(j => {
        if (!mounted) return;
        setModsRaw(Array.isArray(j.modules) ? j.modules : []);
        setLoading(false);
      })
      .catch(e => {
        if (!mounted) return;
        setErr(e?.message || 'Error cargando módulos');
        setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  // 1) Merge de módulos con el mismo nombre + de-dup de modelos por slug
  const merged = useMemo(() => {
    const map = new Map();
    for (const m of modsRaw) {
      const key = m.module || 'Sin módulo';
      const list = map.get(key) || [];
      for (const mm of (m.models || [])) {
        if (!list.find(x => x.slug === mm.slug)) list.push(mm);
      }
      map.set(key, list);
    }
    return [...map.entries()]
      .map(([module, models]) => ({ module, models }))
      .sort((a, b) => a.module.localeCompare(b.module));
  }, [modsRaw]);

  // 2) Filtro por texto
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return merged;
    return merged
      .map(m => ({
        ...m,
        models: (m.models || []).filter(mm =>
          (mm.name || '').toLowerCase().includes(t) ||
          (mm.slug || '').toLowerCase().includes(t) ||
          (m.module || '').toLowerCase().includes(t)
        )
      }))
      .filter(m => m.models.length > 0 || (m.module || '').toLowerCase().includes(t));
  }, [merged, q]);

  const totalModels = useMemo(
    () => merged.reduce((acc, m) => acc + (m.models?.length || 0), 0),
    [merged]
  );

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-10 bg-[#0f172a]/80 backdrop-blur border-b border-white/5">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-semibold text-emerald-300 hover:text-emerald-200">
            Healthy Nutrition Metter
          </Link>
          <div className="flex items-center gap-3">
            {user?.email && (
              <span className="text-sm text-slate-300 hidden sm:inline">
                Hola, {user.email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-sm transition"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Módulos</h1>
            <p className="text-sm text-slate-400">
              {merged.length} módulo{merged.length !== 1 ? 's' : ''} · {totalModels} modelo{totalModels !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <div className="relative flex-1 sm:min-w-[260px]">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M21 21l-4.3-4.3m1.3-4A7 7 0 1 1 5 5a7 7 0 0 1 13 7.7Z"/></svg>
              </span>
              <input
                className="w-full rounded-lg bg-white/5 border border-white/10 px-9 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                placeholder="Buscar módulo o modelo…"
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>
            <div className="inline-flex overflow-hidden rounded-lg border border-white/10">
              <button
                className={cx(
                  'px-3 py-2 text-sm',
                  view === 'list' ? 'bg-white/10 font-medium' : 'hover:bg-white/5'
                )}
                onClick={()=>setView('list')}
                title="Vista de lista"
              >
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M4 6h16v2H4V6Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z"/></svg>
              </button>
              <button
                className={cx(
                  'px-3 py-2 text-sm border-l border-white/10',
                  view === 'grid' ? 'bg-white/10 font-medium' : 'hover:bg-white/5'
                )}
                onClick={()=>setView('grid')}
                title="Vista de tarjetas"
              >
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M10 4H4v6h6V4Zm10 0h-6v6h6V4ZM10 14H4v6h6v-6Zm10 0h-6v6h6v-6Z"/></svg>
              </button>
            </div>
          </div>
        </div>

        {err && (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-200 px-4 py-3">
            {String(err)}
          </div>
        )}

        {/* Loading simple */}
        {loading && (
          <p className="text-slate-400">Cargando módulos…</p>
        )}

        {!loading && filtered.length === 0 && (
          <div className="rounded-lg border border-white/10 p-8 text-center">
            <h3 className="font-medium">No hay módulos</h3>
            <p className="text-sm text-slate-400 mt-1">Intenta limpiar la búsqueda.</p>
          </div>
        )}

        {/* Vista LISTA (como tu imagen) */}
        {!loading && filtered.length > 0 && view === 'list' && (
          <div className="space-y-8">
            {filtered.map(m => (
              <section key={m.module}>
                <h2 className="text-lg font-semibold mb-2">{m.module}</h2>
                <ul className="list-disc pl-6 space-y-1">
                  {(m.models || []).map(mm => {
                    const mod = encodeURIComponent(m.module);
                    const slug = encodeURIComponent(mm.slug);
                    return (
                      <li key={mm.slug}>
                        <Link
                          to={`/${mod}/${slug}/listar`}
                          className="text-emerald-300 hover:underline"
                        >
                          {mm.name}
                        </Link>
                      </li>
                    );
                  })}
                  {(m.models?.length || 0) === 0 && (
                    <li className="text-slate-400">Sin modelos</li>
                  )}
                </ul>
              </section>
            ))}
          </div>
        )}

        {/* Vista GRID opcional */}
        {!loading && filtered.length > 0 && view === 'grid' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map(m => (
              <div key={m.module} className="rounded-xl border border-white/10 bg-white/5 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold">{m.module}</h2>
                  <span className="text-xs px-2 py-1 rounded-full bg-white/10">
                    {(m.models?.length || 0)} modelos
                  </span>
                </div>
                <ul className="space-y-2">
                  {(m.models || []).map(mm => {
                    const mod = encodeURIComponent(m.module);
                    const slug = encodeURIComponent(mm.slug);
                    return (
                      <li key={mm.slug} className="flex items-center justify-between">
                        <Link to={`/${mod}/${slug}/listar`} className="hover:underline">
                          {mm.name}
                        </Link>
                        <Link
                          to={`/${mod}/${slug}/listar`}
                          className="text-slate-300/80 hover:text-slate-100"
                          title="Abrir"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M7 17l5-5l-5-5v10Zm6-10h4v10h-4V7Z"/></svg>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
