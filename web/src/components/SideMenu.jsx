// src/components/SideMenu.jsx
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch, fetchMenu, API } from '../api';

// util: path con módulo respetando mayúsculas y modelo en minúscula
function modelBasePath(moduleName, slug) {
  const mod = encodeURIComponent(moduleName);
  const s = encodeURIComponent(String(slug).toLowerCase());
  return `/${mod}/${s}`;
}

const cx = (...xs) => xs.filter(Boolean).join(' ');

// Paleta coherente con tu app (oscuro por defecto)
// - hover gris sutil
// - activo emerald (verde de tu app) con barrita izquierda
const HOVER =
  'hover:bg-slate-100 dark:hover:bg-slate-800/70';
const ACTIVE =
  'bg-emerald-50 text-emerald-900 dark:bg-emerald-600/15 dark:text-emerald-200 border-l-4 border-emerald-500';

// ============================== Sidebar ==============================
export default function SideMenu({
  code = 'main',
  collapsed = false,
  onToggleCollapsed = () => {},
}) {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const loc = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true); setErr(null);

        // 1) menú backend
        const j = await fetchMenu(code);
        let data = Array.isArray(j?.data) ? j.data : [];

        // 2) fallback desde índice del API
        if (!data.length) {
          const idx = await apiFetch(`${API}/`).then(r => r.json()).catch(() => null);
          const modules = Array.isArray(idx?.modules) ? idx.modules : [];
          data = modules.map((m, i) => ({
            id: `mod-${i}`,
            label: m.module,
            icon: 'section',
            path: '',
            sort: i,
            children: (m.models || []).map((mm, k) => ({
              id: `mod-${i}-m-${k}`,
              label: mm.name || mm.slug,
              icon: 'dot',
              path: modelBasePath(m.module, mm.slug) + '/listar',
              sort: k,
            })),
          }));
        }

        if (mounted) setTree(data);
      } catch (e) {
        if (mounted) { setErr(e?.message || 'No se pudo cargar el menú'); setTree([]); }
      } finally { if (mounted) setLoading(false); }
    })();
    return () => { mounted = false; };
  }, [code]);

  return (
    // Superficie que encaja con tu fondo: claro en light, slate-900 en dark
    <aside className="h-full w-full flex min-h-0 flex-col bg-white border-r border-slate-200 dark:bg-slate-900/80 dark:border-slate-700/60">
      {/* Header pegado, minimal */}
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700/60 dark:bg-slate-900/80">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-600 text-white shadow-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path fill="currentColor" d="M12 2C7 2 3 6 3 11s4 9 9 9 9-4 9-9c0-.34-.02-.67-.06-1H13V3.06C12.67 3.02 12.34 3 12 3zM11 13H7v-2h4V7h2v4h4v2h-4v4h-2v-4z"/>
            </svg>
          </span>
          {!collapsed && (
            <div className="leading-none">
              <p className="text-[13px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                Healthy Nutrition
              </p>
              <p className="text-[11px] text-slate-400">Metter</p>
            </div>
          )}
        </div>
      </div>

      {/* Lista desplazable */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {loading && <Skeleton />}
        {err && (
          <div className="mb-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-400/40 dark:bg-rose-900/20 dark:text-rose-200">
            {err}
          </div>
        )}

        {!loading && !err && (
          <nav className="flex h-full flex-col">
            <div className="space-y-8">
              {tree.map((node) => (
                <Section
                  key={node.id ?? node.label}
                  node={node}
                  currentPath={loc.pathname}
                  collapsed={collapsed}
                />
              ))}
            </div>

            {/* bloques al fondo */}
            <div className="mt-auto pt-8 space-y-8">
              <StaticBlock
                title="Support Service"
                collapsed={collapsed}
                items={[
                  { label: 'FAQ', icon: 'faq', to: '#' },
                  { label: 'Chat', icon: 'chat', to: '#' },
                ]}
              />
              <StaticBlock
                title="Account"
                collapsed={collapsed}
                items={[
                  { label: 'Settings', icon: 'settings', to: '#' },
                  { label: 'Logout', icon: 'logout', to: '#', onClick: () => navigate('/login') },
                ]}
              />
            </div>
          </nav>
        )}
      </div>
    </aside>
  );
}

/* ============================== Section ============================== */
function Section({ node, currentPath, collapsed }) {
  const hasChildren = (node.children || []).length > 0;
  const [open, setOpen] = useState(true);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={cx(
          'flex w-full items-center gap-2 rounded-md px-2 py-1.5',
          'text-[11px] font-semibold uppercase tracking-wide',
          'text-slate-500 dark:text-slate-400',
          'hover:bg-slate-100 dark:hover:bg-slate-800/70',
          collapsed && 'justify-center'
        )}
        title={collapsed ? node.label : undefined}
      >
        <Icon name="section" className="text-slate-400" />
        {!collapsed && <span>{node.label}</span>}
        {!collapsed && (
          <svg
            viewBox="0 0 24 24"
            className={cx('ml-auto h-4 w-4 text-slate-400 transition-transform', open ? 'rotate-90' : '')}
          >
            <path fill="currentColor" d="M9 6l6 6-6 6"/>
          </svg>
        )}
      </button>

      {open && hasChildren && (
        <ul className={cx('mt-2 space-y-1', collapsed ? 'px-0' : 'pl-0')}>
          {[...(node.children || [])]
            .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
            .map(child => (
              <MenuItem
                key={child.id ?? `${node.id}-${child.label}`}
                node={child}
                currentPath={currentPath}
                collapsed={collapsed}
              />
            ))}
        </ul>
      )}
    </div>
  );
}

/* ============================== Item ============================== */
function MenuItem({ node, currentPath, collapsed }) {
  const active = useMemo(
    () => currentPath === node.path || currentPath.startsWith((node.path || '') + '/'),
    [currentPath, node.path]
  );

  return (
    <li>
      <Link
        to={node.path || '#'}
        title={collapsed ? node.label : undefined}
        className={cx(
          'relative flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition',
          'text-slate-700 dark:text-slate-200',
          active ? ACTIVE : HOVER
        )}
      >
        <Icon name={node.icon} className={active ? 'text-emerald-600 dark:text-emerald-300' : ''} />
        {!collapsed && <span className="truncate">{node.label}</span>}
      </Link>
    </li>
  );
}

/* ============================== Bloques estáticos ============================== */
function StaticBlock({ title, items, collapsed }) {
  return (
    <div>
      <div
        className={cx(
          'flex items-center gap-2 rounded-md px-2 py-1.5',
          'text-[11px] font-semibold uppercase tracking-wide',
          'text-slate-500 dark:text-slate-400',
          collapsed && 'justify-center'
        )}
        title={collapsed ? title : undefined}
      >
        <Icon name="section" className="text-slate-400" />
        {!collapsed && <span>{title}</span>}
      </div>
      <ul className={cx('mt-2 space-y-1', collapsed ? 'px-0' : 'pl-0')}>
        {items.map(it => (
          <li key={it.label}>
            <Link
              to={it.to || '#'}
              onClick={it.onClick}
              title={collapsed ? it.label : undefined}
              className={cx(
                'relative flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition',
                'text-slate-700 dark:text-slate-200',
                HOVER
              )}
            >
              <Icon name={it.icon} />
              {!collapsed && <span className="truncate">{it.label}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================== Iconos ============================== */
function Icon({ name, className = '' }) {
  const base = cx('h-4 w-4 text-slate-500 dark:text-slate-400', className);
  switch ((name || '').toLowerCase()) {
    case 'section': return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 3 7v3l9 4 9-4V7l-9-4Z"/></svg>;
    case 'grid':    return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4v6h6V4Zm10 0h-6v6h6V4ZM10 14H4v6h6v-6Zm10 0h-6v6h6v-6Z"/></svg>;
    case 'shield':  return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z"/></svg>;
    case 'key':     return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M14 3a7 7 0 1 0 6.32 10H22v4h-3v3h-3v-3h-2v-2h2v-2.1A7 7 0 0 0 14 3Z"/></svg>;
    case 'users':   return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4ZM6 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm10 2c-3.31 0-6 2.69-6 6h12c0-3.31-2.69-6-6-6ZM6 15c-2.67 0-6 1.34-6 4v2h8v-2"/></svg>;
    case 'dot':     return <span className="inline-block h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />;
    case 'faq':     return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-2h2Zm2.07-7.75-.9.92A3.49 3.49 0 0 0 13 12h-2v-.5a4.5 4.5 0 1 1 7.5-3.5 4 4 0 0 1-1.43 3.08Z"/></svg>;
    case 'chat':    return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16v12H5.17L4 17.17V4Zm2 4v2h12V8H6Zm0 4v2h8v-2H6Z"/></svg>;
    case 'settings':return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8.94 3-1.66-.96c.05-.33.08-.67.08-1.04s-.03-.71-.08-1.04l1.66-.96-1-1.73-1.92 1.11a7.95 7.95 0 0 0-1.8-1.04L16 2h-2l-.22 2.24a8.27 8.27 0 0 0-1.56 0L12 2H10l-.22 2.24c-.64.25-1.24.59-1.8 1.04L6.06 4.17l-1 1.73 1.66.96c-.05.33-.08.67-.08 1.04s.03.71.08 1.04l-1.66.96 1 1.73 1.92-1.11c.56.45 1.16.79 1.8 1.04L10 16h2l.22-2.24a8.27 8.27 0 0 0 1.56 0L14 16h2l.22-2.24c.64-.25 1.24-.59 1.8-1.04l1.92 1.11 1-1.73Z"/></svg>;
    case 'logout':  return <svg className={base} viewBox="0 0 24 24" fill="currentColor"><path d="M10 17v2H4V5h6v2H6v10h4Zm9-5-4-4v3H9v2h6v3l4-4Z"/></svg>;
    default:        return <span className={base} />;
  }
}

/* ============================== Skeleton ============================== */
function Skeleton() {
  return (
    <div className="animate-pulse space-y-4 px-1">
      <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-9 rounded-md bg-slate-200 dark:bg-slate-800" />
      ))}
      <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-9 rounded-md bg-slate-200 dark:bg-slate-800" />
      ))}
    </div>
  );
}
