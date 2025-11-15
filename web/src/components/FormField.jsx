// src/components/FormField.jsx
export default function FormField({ field, value, onChange }) {
  const { name, label, kind, required, enumValues } = field;
  const set = (v) => onChange?.(name, v);

  // ENUM -> select
  if (kind === 'enum' && Array.isArray(enumValues) && enumValues.length) {
    return (
      <div className="space-y-1">
        <label className="block text-sm opacity-80">
          {label}{required ? ' *' : ''}
        </label>
        <select
          className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          value={value ?? ''}
          onChange={(e)=>set(e.target.value)}
        >
          {!required && <option value="">—</option>}
          {enumValues.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    );
  }

  if (kind === 'checkbox') {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!value}
          onChange={e => set(e.target.checked)}
        />
        {label}{required ? ' *' : ''}
      </label>
    );
  }

  if (kind === 'textarea') {
    return (
      <div className="space-y-1">
        <label className="block text-sm opacity-80">
          {label}{required ? ' *' : ''}
        </label>
        <textarea
          className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          value={value ?? ''}
          onChange={e => set(e.target.value)}
          rows={4}
        />
      </div>
    );
  }

  const type = (kind === 'number' || kind === 'date') ? kind : 'text';
  return (
    <div className="space-y-1">
      <label className="block text-sm opacity-80">
        {label}{required ? ' *' : ''}
      </label>
      <input
        type={type}
        className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
        value={value ?? (kind === 'number' ? '' : '')}
        onChange={e => set(type === 'number' ? Number(e.target.value) : e.target.value)}
      />
    </div>
  );
}
