const { Op } = require('sequelize');

function buildQueryOptions(model, query) {
  const attrs = model.rawAttributes;
  const where = {};
  const q = (query.q || '').trim();
  const limit = Math.min(parseInt(query.limit || '25', 10) || 25, 500);
  const offset = parseInt(query.offset || '0', 10) || 0;

  let order = [[model.primaryKeyAttribute || 'id', 'ASC']];
  if (query.order) {
    order = String(query.order).split(',').map(x => x.trim()).filter(Boolean).map(p => {
      const [f, dir] = p.split(':');
      return [f, String(dir || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC'];
    });
  }

  for (const [name, meta] of Object.entries(attrs)) {
    if (query[name] != null) where[name] = castValue(meta, query[name]);
    const minKey = `${name}_min`; const maxKey = `${name}_max`;
    if (query[minKey] != null || query[maxKey] != null) {
      where[name] = {
        ...(where[name] || {}),
        ...(query[minKey] != null ? { [Op.gte]: castValue(meta, query[minKey]) } : {}),
        ...(query[maxKey] != null ? { [Op.lte]: castValue(meta, query[maxKey]) } : {}),
      };
    }
  }

  if (q) {
    const likeFields = Object.entries(attrs)
      .filter(([, meta]) => String(meta.type).toLowerCase().includes('string'))
      .map(([name]) => ({ [name]: { [Op.like]: `%${q}%` } }));
    if (likeFields.length) where[Op.or] = likeFields;
  }

  let paranoid = true;
  if (model.options.paranoid && String(query.withDeleted).toLowerCase() === 'true') paranoid = false;

  return { where, limit, offset, order, paranoid };
}

function castValue(meta, val) {
  const t = String(meta.type).toLowerCase();
  if (t.includes('int') || t.includes('decimal') || t.includes('float') || t.includes('double') || t.includes('real')) {
    const n = Number(val); return Number.isNaN(n) ? null : n;
  }
  if (t.includes('boolean')) return ['true','1','t','yes','y','si','sí'].includes(String(val).toLowerCase());
  if (t.includes('date')) { const d = new Date(val); return isNaN(d.getTime()) ? null : d; }
  return val;
}

module.exports = { buildQueryOptions };
