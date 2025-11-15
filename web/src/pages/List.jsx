import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { apiUrl, apiFetch } from '../api';

export default function List(){
  const { module, slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [meta, setMeta] = useState(null);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);

  const limit = Number(params.get('limit') || 25);
  const offset = Number(params.get('offset') || 0);
  const q = params.get('q') || '';

  useEffect(() => {
    apiFetch(apiUrl(module, slug, '/__meta'))
      .then(r => r.json())
      .then(setMeta);
  }, [module, slug]);

  useEffect(() => {
    const qs = new URLSearchParams({ limit, offset, q });
    apiFetch(apiUrl(module, slug, '/listar?' + qs.toString()))
      .then(r => r.json())
      .then(j => { setRows(j.data || []); setTotal(j.total || 0); });
  }, [module, slug, limit, offset, q]);

  const cols = useMemo(() => {
    if (!meta) return [];
    return Object.entries(meta.attributes || {})
      .filter(([_, a]) => a.crud?.list)
      .map(([k]) => k);
  }, [meta]);

  const pk = meta?.primaryKey || 'id';
  const canCreate = meta?.allowedActions?.includes('create');

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">{meta?.name || slug}</h1>
        {canCreate && (
          <Link className="btn btn-primary" to={`/${module}/${slug}/registrar`}>
            + Nuevo
          </Link>
        )}
      </div>

      <form onSubmit={e => e.preventDefault()} className="mb-3 flex gap-2">
        <input
          className="input max-w-xs"
          placeholder="Buscar..."
          value={q}
          onChange={e => setParams({ q: e.target.value, limit, offset: 0 })}
        />
      </form>

      <div className="overflow-auto">
        <table className="table">
          <thead>
            <tr>
              <th>{pk}</th>
              {cols.map(c => <th key={c}>{c}</th>)}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r[pk]}>
                <td>{r[pk]}</td>
                {cols.map(c => <td key={c + r[pk]}>{format(r[c])}</td>)}
                <td className="whitespace-nowrap">
                  <Link className="btn btn-ghost" to={`/${module}/${slug}/modificar/${r[pk]}`}>
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          className="btn btn-ghost"
          disabled={offset === 0}
          onClick={() => setParams({ q, limit, offset: Math.max(0, offset - limit) })}
        >
          Anterior
        </button>
        <span className="text-sm text-gray-600">Mostrando {rows.length} de {total}</span>
        <button
          className="btn btn-ghost"
          disabled={offset + limit >= total}
          onClick={() => setParams({ q, limit, offset: offset + limit })}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}

function format(v){ if(v==null) return ''; if(typeof v==='object') return JSON.stringify(v); return String(v); }
