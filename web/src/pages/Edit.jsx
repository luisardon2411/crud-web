// src/pages/Edit.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiUrl, apiFetch, getUser } from '../api';
import FormField from '../components/FormField';

export default function Edit(){
  const { module, slug, id } = useParams();
  const [meta, setMeta] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const nav = useNavigate();

  // ---- helpers ----
  const user = getUser();
  const userPerms = new Set((user?.perms || []).map(p => String(p).toLowerCase()));

  const can = (action) => {
    // 1) si el backend ya mandó allowedActions, úsalo
    if (Array.isArray(meta?.allowedActions) && meta.allowedActions.includes(action)) return true;

    // 2) fallback con permisos del usuario (normalizado)
    const a = String(action).toLowerCase();
    const byModelName = meta?.name ? `${meta.name}:${action}`.toLowerCase() : '';
    const bySlug = slug ? `${slug}:${action}`.toLowerCase() : '';
    return (byModelName && userPerms.has(byModelName)) || (bySlug && userPerms.has(bySlug));
  };

  // __meta del modelo
  useEffect(() => {
    let mounted = true;
    apiFetch(apiUrl(module, slug, '/__meta'))
      .then(r => r.json())
      .then(j => { if (mounted) setMeta(j); })
      .catch(() => {});
    return () => { mounted = false; };
  }, [module, slug]);

  // datos del registro
  useEffect(() => {
    let mounted = true;
    apiFetch(apiUrl(module, slug, `/buscar/${encodeURIComponent(id)}`))
      .then(r => r.json())
      .then(j => { if (mounted) setValues(j.data || {}); })
      .catch(() => {});
    return () => { mounted = false; };
  }, [module, slug, id]);

  const pk = meta?.primaryKey || 'id';

  const fields = useMemo(() => {
    if (!meta) return [];
    return Object.entries(meta.attributes || {})
      .filter(([_, a]) => !a.primaryKey && a.crud?.update)
      .map(([name, a]) => ({
        name,
        label: name,
        kind: kind(a.type),
        required: a.crud?.required || a.allowNull === false
      }));
  }, [meta]);

  const canUpdate = can('update');
  const canDelete = can('delete');

  const onChange = (n, v) => setValues(s => ({ ...s, [n]: v }));

  async function onSubmit(e){
    e.preventDefault();
    if (!fields.length) return;
    setSaving(true);
    try {
      const r = await apiFetch(
        apiUrl(module, slug, `/modificar/${encodeURIComponent(values[pk] || id)}`),
        { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) }
      );
      const j = await r.json();
      if (j.ok) nav(`/${module}/${slug}/listar`);
      else alert(j.message || 'Error actualizando');
    } catch (err) {
      alert(err?.message || 'Error actualizando (posible falta de permisos)');
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(){
    if (!confirm('¿Eliminar registro?')) return;
    try {
      const r = await apiFetch(
        apiUrl(module, slug, `/eliminar/${encodeURIComponent(values[pk] || id)}`),
        { method: 'DELETE' }
      );
      const j = await r.json();
      if (j.ok) nav(`/${module}/${slug}/listar`);
      else alert(j.message || 'Error eliminando');
    } catch (err) {
      alert(err?.message || 'Error eliminando (posible falta de permisos)');
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-3">
        Editar {meta?.name || slug} #{values[pk] || id}
      </h1>

      <form className="space-y-3 max-w-lg" onSubmit={onSubmit}>
        {fields.map(f => (
          <FormField key={f.name} field={f} value={values[f.name]} onChange={onChange} />
        ))}

        <div className="flex gap-2">
          {fields.length > 0 && (
            <button
              className="btn btn-primary"
              type="submit"
              disabled={!canUpdate || saving}
              title={!canUpdate ? 'No tienes permiso para actualizar' : undefined}
            >
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
          )}

          {canDelete && (
            <button className="btn" type="button" onClick={onDelete}>
              Eliminar
            </button>
          )}

          <Link className="btn btn-ghost" to={`/${module}/${slug}/listar`}>Cancelar</Link>
        </div>
      </form>
    </div>
  );
}

function kind(t){
  t = String(t).toLowerCase();
  if (t.includes('int') || t.includes('dec') || t.includes('float') || t.includes('double') || t.includes('real')) return 'number';
  if (t.includes('bool')) return 'checkbox';
  if (t.includes('date')) return 'date';
  if (t.includes('text')) return 'textarea';
  return 'text';
}
