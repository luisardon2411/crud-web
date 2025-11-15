// src/main.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
  useNavigate
} from 'react-router-dom';
import './index.css';

import Dashboard from './pages/Dashboard';
import List from './pages/List';
import Create from './pages/Create';
import Edit from './pages/Edit';
import Login from './pages/Login';
import Register from './pages/Register';

import { AuthProvider, useAuth } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import SideMenu from './components/SideMenu';

/* --------------------------- helpers --------------------------- */
const cx = (...xs) => xs.filter(Boolean).join(' ');

function InitialsAvatar({ name = '', className = '' }) {
  const initials = useMemo(() => {
    const src = String(name || '').split('@')[0] || 'U';
    const parts = src.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(' ');
    const letters = (parts[0]?.[0] || 'U') + (parts[1]?.[0] || '');
    return letters.toUpperCase();
  }, [name]);

  return (
    <div
      className={cx(
        'grid h-8 w-8 place-items-center rounded-full text-[13px] font-semibold',
        'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200',
        className
      )}
      aria-hidden
    >
      {initials}
    </div>
  );
}

function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    if (dark) { document.documentElement.classList.add('dark'); localStorage.setItem('theme','dark'); }
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme','light'); }
  }, [dark]);
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (!saved) setDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);
  return (
    <button
      type="button"
      onClick={() => setDark(v => !v)}
      className={cx(
        'inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm',
        'hover:bg-slate-100 dark:hover:bg-slate-800',
        className
      )}
      aria-label="Cambiar tema"
      title="Cambiar tema"
    >
      {dark ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path fill="currentColor" d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 1 0 9.79 9.79z"/></svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path fill="currentColor" d="M6.76 4.84 4.96 3.05 3.17 4.84l1.79 1.79 1.8-1.79zM12 5a1 1 0 0 1-1-1V1h2v3a1 1 0 0 1-1 1zm7 7a7 7 0 1 1-7-7 7 7 0 0 1 7 7zM5 13H2v-2h3v2zm17 0h-3v-2h3v2zM13 23h-2v-3a1 1 0 0 1 2 0v3z"/></svg>
      )}
      <span className="hidden sm:inline">{dark ? 'Oscuro' : 'Claro'}</span>
    </button>
  );
}

/* ------------------------ shortcuts y search ------------------------ */
function useShortcut(keys, handler) {
  useEffect(() => {
    function onKey(e){
      if ((e.metaKey || e.ctrlKey) && keys.includes('k') && e.key.toLowerCase() === 'k') handler(e);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [keys.join(','), handler]);
}
const Kbd = ({ children }) => (
  <kbd className="rounded-md border px-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700">
    {children}
  </kbd>
);
const SearchInput = React.forwardRef(function SearchInput({ onSubmit }, ref){
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  return (
    <form onSubmit={(e)=>{ e.preventDefault(); onSubmit?.(new FormData(e.currentTarget).get('q')||''); }} className="relative w-full">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="currentColor" d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.71.71l.27.28v.79L20 21.5 21.5 20l-6-6zM10 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/></svg>
      </span>
      <input
        ref={ref}
        type="search"
        name="q"
        placeholder="Buscar…"
        className={cx(
          'w-full rounded-full border bg-white pl-10 pr-16 py-2 text-sm',
          'placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-emerald-500/50',
          'border-slate-200 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100'
        )}
      />
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1">
        <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd><Kbd>K</Kbd>
      </span>
    </form>
  );
});

/* ------------------------ Sidebar Layout Context ------------------------ */
const SidebarCtx = React.createContext(null);
export function useSidebar(){
  return React.useContext(SidebarCtx) || {
    hidden:false, collapsed:false,
    toggleHidden:()=>{}, toggleCollapsed:()=>{}
  };
}

/* ----------------------------- NavBar (dentro de la columna 70%) ----------------------------- */
function NavBar(){
  const { user, logout } = useAuth();
  const loc = useLocation();
  const navigate = useNavigate();
  const { hidden, toggleHidden } = useSidebar();

  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = React.useRef(null);

  const hide = loc.pathname === '/login' || loc.pathname === '/register';
  useShortcut(['k'], (e) => { e.preventDefault(); searchRef.current?.focus(); });
  if (hide) return null;

  return (
    <div className="sticky top-0 z-30">
      <nav
        className={cx(
          'w-full px-6 py-3',
          'flex items-center gap-3',
          'border-b border-slate-200 bg-white',
          'dark:border-slate-800 dark:bg-slate-900'
        )}
      >
        {/* Toggle mostrar/ocultar sidebar completo */}
        <button
          type="button"
          onClick={toggleHidden}
          className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          title={hidden ? 'Mostrar panel' : 'Ocultar panel'}
          aria-label="Alternar panel lateral"
        >
          {hidden ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-700 dark:text-slate-300"><path fill="currentColor" d="M3 4h18v16H3V4zm2 2v12h6V6H5z"/></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-700 dark:text-slate-300"><path fill="currentColor" d="M4 4h16v16H4V4zm2 2h4v12H6V6z"/></svg>
          )}
        </button>

        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-600 text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              <path fill="currentColor" d="M12 2C7 2 3 6 3 11s4 9 9 9 9-4 9-9c0-.34-.02-.67-.06-1H13V3.06C12.67 3.02 12.34 3 12 3zM11 13H7v-2h4V7h2v4h4v2h-4v4h-2v-4z"/>
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            Healthy Nutrition <span className="text-slate-500 dark:text-slate-400 font-normal">Metter</span>
          </span>
        </Link>

        {/* Search */}
        <div className="mx-auto hidden min-w-[320px] max-w-xl flex-1 md:flex">
          <SearchInput ref={searchRef} onSubmit={(q)=>{ console.log('buscar:', q); }} />
        </div>

        {/* Right actions */}
        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeToggle />
          {user ? (
            <div className="relative">
              <button
                onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-haspopup="menu"
                aria-expanded={open}
              >
                <span className="hidden text-sm text-slate-600 dark:text-slate-300 lg:inline">
                  {user.email || user.username}
                </span>
                <InitialsAvatar name={user.email || user.username} />
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500 dark:text-slate-400"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg>
              </button>
              {open && (
                <div role="menu" className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <button onClick={() => { setOpen(false); navigate('/'); }} className="block w-full px-4 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800">Inicio</button>
                  <button onClick={() => { setOpen(false); }} className="block w-full px-4 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800">Perfil (pronto)</button>
                  <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
                  <button onClick={() => { setOpen(false); logout(); }} className="block w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/30">Salir</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link className="rounded-lg px-2.5 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" to="/login">Login</Link>
              <Link className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-sm font-medium text-white hover:bg-emerald-700" to="/register">Crear cuenta</Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}

/* ------------------------ Breadcrumbs (columna derecha) ------------------------ */
function Breadcrumbs() {
  const loc = useLocation();
  const parts = loc.pathname.split('/').filter(Boolean);
  if (!parts.length) return null;
  let path = '';
  return (
    <div className="px-6 py-2 text-sm text-slate-500 dark:text-slate-400">
      <Link to="/" className="hover:underline">Inicio</Link>
      {parts.map((p, i) => {
        path += '/' + p;
        const label = decodeURIComponent(p).replace(/^\w/, c=>c.toUpperCase());
        return (
          <span key={i}>
            <span className="mx-2">/</span>
            <Link to={path} className="hover:underline">{label}</Link>
          </span>
        );
      })}
    </div>
  );
}

/* --------------------------- Shell con Flex (full-bleed sidebar) --------------------------- */
function Shell({ children }) {
  useLocation();

  const [sbHidden, setSbHidden] = useState(false);
  const [sbCollapsed, setSbCollapsed] = useState(false);

  return (
    <SidebarCtx.Provider value={{
      hidden: sbHidden,
      collapsed: sbCollapsed,
      toggleHidden: () => setSbHidden(v => !v),
      toggleCollapsed: () => setSbCollapsed(v => !v),
    }}>
      <div className="h-screen w-full flex overflow-hidden">
        {/* Sidebar (ancho 30%) */}
        <aside
          className={[
            'relative flex-shrink-0 transition-[width] duration-300',
            'min-h-0',                 // <— permite que sus hijos scrollen
            sbHidden ? 'overflow-hidden' : ''
          ].join(' ')}
          style={{ width: sbHidden ? 0 : '30%' }}
        >
          {!sbHidden && (
            <SideMenu
              code="main"
              collapsed={sbCollapsed}
              onToggleCollapsed={() => setSbCollapsed(v => !v)}
            />
          )}
        </aside>

        {/* Columna derecha */}
        <section className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          <NavBar />
          <Breadcrumbs />
          <main className="flex-1 min-h-0 overflow-auto px-6 pb-8 min-w-0">
            {children}
          </main>
        </section>
      </div>
    </SidebarCtx.Provider>
  );
}




/* ------------------------------- App ------------------------------- */
function App(){
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Públicas */}
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          {/* Privadas */}
          <Route element={<RequireAuth/>}>
            <Route path="/" element={<Shell><Dashboard/></Shell>} />
            <Route path="/:module/:slug" element={<Shell><Navigate to="listar" replace /></Shell>} />
            <Route path="/:module/:slug/listar" element={<Shell><List/></Shell>} />
            <Route path="/:module/:slug/registrar" element={<Shell><Create/></Shell>} />
            <Route path="/:module/:slug/modificar/:id" element={<Shell><Edit/></Shell>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
