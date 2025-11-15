// src/components/SelectRemote.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { apiUrl, apiFetch } from '../api';

const DEBOUNCE = 0;

function pluralize(s='') {
  if (s.endsWith('s')) return s;
  if (s.endsWith('ón')) return s.slice(0,-2) + 'ones';
  if (s.endsWith('z')) return s.slice(0,-1) + 'ces';
  return s + 's';
}

export default function SelectRemote({
  targets = [],              // [{ module, slug }, ...]
  target,                    // compat: target único (opcional)
  relationGuess,             // { parent:{ module, slug, id }, alias? }
  childBaseSlug,
  value,
  onChange,
  valueField = 'id',
  labelField = 'nombre',
  placeholder = 'Seleccione…',
  disabled = false,
  mostrar,
}) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  // normaliza lista de targets
  const targetList = useMemo(() => {
    const arr = [];
    if (target?.module && target?.slug) arr.push(target);
    if (Array.isArray(targets)) arr.push(...targets.filter(t => t?.module && t?.slug));
    return arr;
  }, [target, targets]);

  const parent = relationGuess?.parent;
  const alias = relationGuess?.alias || (childBaseSlug ? pluralize(childBaseSlug).toLowerCase() : undefined);
  const tryRelation = !!(parent?.module && parent?.slug && parent?.id && alias);

  async function fetchJSON(url, opts) {
    const res = await apiFetch(url, opts);
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j?.ok === false) throw new Error(j?.message || res.statusText);
    return j;
  }

  useEffect(() => {
    let stop = false;
    const run = async () => {
      setLoading(true);
      try {
        // 1) intentar relación
        if (tryRelation) {
          const url = apiUrl(parent.module, parent.slug, `/${encodeURIComponent(parent.id)}/${encodeURIComponent(alias)}/listar`);
          try {
            const j = await fetchJSON(url);
            if (!stop) { setOptions(j?.data || []); return; }
          } catch {/* sigue con targets */}
        }
        // 2) intentar targets en orden
        const qs = mostrar?.length ? `?${new URLSearchParams({ mostrar: mostrar.join(',') })}` : '';
        for (const t of targetList) {
          const url = apiUrl(t.module, t.slug, `/listar${qs}`);
          try {
            const j = await fetchJSON(url);
            if (!stop) { setOptions(j?.data || []); return; }
          } catch {
            // prueba siguiente
          }
        }
        if (!stop) setOptions([]);
      } finally {
        if (!stop) setLoading(false);
      }
    };
    const tm = setTimeout(run, DEBOUNCE);
    return () => { stop = true; clearTimeout(tm); };
  }, [tryRelation, parent?.module, parent?.slug, parent?.id, alias, JSON.stringify(targetList), JSON.stringify(mostrar)]);

  const isDisabled = disabled || loading || (tryRelation && !parent?.id);

  return (
    <select
      className="border rounded px-2 py-2"
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value ? e.target.value : null)}
      disabled={isDisabled}
    >
      <option value="">{loading ? 'Cargando…' : placeholder}</option>
      {options.map(opt => (
        <option key={opt[valueField]} value={opt[valueField]}>
          {opt[labelField] ?? opt[valueField]}
        </option>
      ))}
    </select>
  );
}
