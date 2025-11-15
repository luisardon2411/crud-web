// src/pages/Create.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API, apiUrl, apiFetch, getUser } from '../api';  // ⟵ importa API aquí
import FormField from '../components/FormField';
import SelectRemote from '../components/SelectRemote';

const toPascal = (s='') => s.replace(/[_\s-]+/g,' ')
  .replace(/(?:^|\s)([a-z])/g, (_,c)=>c.toUpperCase())
  .replace(/\s+/g,'');

const pluralize = (s='') => {
  if (!s) return s;
  if (s.endsWith('s')) return s;
  if (s.endsWith('ón')) return s.slice(0,-2) + 'ones';
  if (s.endsWith('z')) return s.slice(0,-1) + 'ces';
  return s + 's';
};

export default function Create(){
  const { module, slug } = useParams();
  const [meta, setMeta] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [modulePool, setModulePool] = useState([module]); // ⟵ candidatos de módulos
  const nav = useNavigate();

  // __meta (igual)
  useEffect(()=> {
    let mounted = true;
    apiFetch(apiUrl(module, slug, '/__meta'))
      .then(r=>r.json())
      .then(j => { if (mounted) setMeta(j); })
      .catch(()=>{});
    return () => { mounted = false; };
  }, [module, slug]);

  // 🔹 MÓDULOS dinámicos desde /api/
  useEffect(()=> {
    let mounted = true;
    apiFetch(`${API}/`)           // ← GET /api/
      .then(r => r.json())
      .then(j => {
        if (!mounted) return;
        // j.modules puede tener forma [{ module:'Nutricion', models:[...] }, ...]
        const mods = Array.isArray(j?.modules)
          ? j.modules.map(m => m?.module || m?.name).filter(Boolean)
          : [];
        // prioriza el módulo actual y quita duplicados manteniendo orden
        const unique = Array.from(new Set([module, ...mods]));
        setModulePool(unique);
      })
      .catch(()=> setModulePool([module]));
    return () => { mounted = false; };
  }, [module]);

  const fields = useMemo(()=>{
    if(!meta) return [];
    const entries = Object.entries(meta.attributes||{});

    const fkNames = entries
      .filter(([n,a]) => /Id$/.test(n) && !a.primaryKey && a.crud?.create)
      .map(([n]) => n);

    return entries
      .filter(([_,a])=>!a.primaryKey && a.crud?.create)
      .map(([name,a])=>{
        const base = {
          name,
          label: name,
          kind: kind(a, name),
          enumValues: a.enumValues,
          required: a.crud?.required || a.allowNull===false
        };

        if (base.kind !== 'select-remote') return base;

        // Slugs candidatos del hijo: XId → "X" y "X + SlugActual" (ej: Categoria, CategoriaAlimento)
        const childBase = name.replace(/Id$/, '');
        const childSlug1 = toPascal(childBase);
        const childSlug2 = toPascal(childBase + toPascal(slug));

        // Producto cartesiano [slugs] × [modulePool]; primero el módulo actual
        const targets = [];
        for (const m of modulePool) {
          targets.push({ module: m, slug: childSlug1 });
          targets.push({ module: m, slug: childSlug2 });
        }

        // Relación dependiente si otro FK ya tiene valor
        let relationGuess = null;
        for (const cand of fkNames) {
          if (cand === name) continue;
          const parentVal = values[cand];
          if (parentVal == null || parentVal === '') continue;

          const parentBase = cand.replace(/Id$/, '');
          const parentSlug = toPascal(parentBase);
          const alias = pluralize(childSlug1).toLowerCase();

          // Para relaciones anidadas, usamos el módulo actual (suele ser correcto)
          relationGuess = { parent: { module, slug: parentSlug, id: parentVal }, alias };
          break;
        }

        return {
          ...base,
          isFK: true,
          lookup: {
            targets,                   // SelectRemote probará en orden
            relationGuess,             // si aplica
            childBaseSlug: childSlug1,
            labelField: 'nombre',
            valueField: 'id'
          }
        };
      });
  }, [meta, module, slug, values, modulePool]);

  // permisos / submit (igual que antes) ...
  const user = getUser();
  const perms = new Set((user?.perms||[]).map(p=>String(p).toLowerCase()));
  const can = (action)=>{
    if (meta?.allowedActions?.includes(action)) return true;
    const a = action.toLowerCase();
    const byName = meta?.name ? `${meta.name}:${action}`.toLowerCase() : '';
    const bySlug = slug ? `${slug}:${action}`.toLowerCase() : '';
    return (byName && perms.has(byName)) || (bySlug && perms.has(bySlug));
  };
  const canCreate = can('create');

  const onChange = (n,v)=>setValues(s=>({ ...s, [n]:v }));

  async function onSubmit(e){
    e.preventDefault();
    if (!fields.length) return;
    setSaving(true);
    try {
      const r = await apiFetch(
        apiUrl(module, slug, '/registrar'),
        { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(values) }
      );
      const j = await r.json();
      if(j.ok) nav(`/${module}/${slug}/listar`);
      else alert(j.message||'Error creando');
    } catch (err) {
      alert(err?.message || 'Error creando (posible falta de permisos)');
    } finally {
      setSaving(false);
    }
  }

  if (meta && !canCreate) return (
    <div>
      <h1 className="text-xl font-semibold mb-3">Crear {meta?.name||slug}</h1>
      <p className="text-red-600">No tienes permisos para crear en este recurso.</p>
      <Link className="btn btn-ghost mt-3" to={`/${module}/${slug}/listar`}>Volver</Link>
    </div>
  );

  return (
    <div>
      <h1 className="text-xl font-semibold mb-3">Crear {meta?.name||slug}</h1>
      <form className="space-y-3 max-w-lg" onSubmit={onSubmit}>
        {fields.map(f=> {
          if (f.kind === 'select-remote' && f.isFK) {
            const { targets, relationGuess, labelField, valueField, childBaseSlug } = f.lookup || {};
            const needsParent = !!relationGuess && (relationGuess.parent?.id == null || relationGuess.parent?.id === '');
            return (
              <div key={f.name} className="flex flex-col gap-1">
                <label className="text-sm">{f.label}</label>
                <SelectRemote
                  targets={targets}
                  relationGuess={relationGuess || undefined}
                  childBaseSlug={childBaseSlug}
                  value={values[f.name] ?? ''}
                  onChange={(id) => onChange(f.name, id)}
                  labelField={labelField}
                  valueField={valueField}
                  mostrar={['id', labelField]}
                  disabled={needsParent}
                />
              </div>
            );
          }
          return (
            <FormField
              key={f.name}
              field={f}
              value={values[f.name]}
              onChange={onChange}
            />
          );
        })}
        <div className="flex gap-2">
          <button className="btn btn-primary" type="submit" disabled={!canCreate || saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
          <Link className="btn btn-ghost" to={`/${module}/${slug}/listar`}>Cancelar</Link>
        </div>
      </form>
    </div>
  );
}

function kind(attr, name){
  if (/Id$/.test(name)) return 'select-remote';
  if (Array.isArray(attr?.enumValues)) return 'enum';
  const t=String(attr?.type||'').toLowerCase();
  if(t.includes('int')||t.includes('dec')||t.includes('float')||t.includes('double')||t.includes('real')) return 'number';
  if(t.includes('bool')) return 'checkbox';
  if(t.includes('date')) return 'date';
  if(t.includes('text')) return 'textarea';
  return 'text';
}
