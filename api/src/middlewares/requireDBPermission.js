// api/src/middlewares/requireDBPermission.js
const slugify = require('slugify');

function toKey(resource, action) {
  const r = slugify(String(resource), { lower: true, strict: true });
  const a = String(action).toLowerCase();
  return `${r}:${a}`;
}

function buildNormalizedPermSet(req) {
  // Fuente: preferimos req.perms (Set/Array),
  // si no existe, probamos req.user?.perms del JWT
  const src = req.perms || req.user?.perms || [];
  const arr = Array.isArray(src) ? src : [...src];

  // Normaliza cada permiso que venga como "Recurso:accion"
  return new Set(
    arr.map(p => {
      const [res, act] = String(p).split(':', 2);
      return toKey(res || '', act || '');
    })
  );
}

function requireDBPermission(resource, action) {
  const want = toKey(resource, action);
  return (req, res, next) => {
    // Construimos un Set normalizado una sola vez por request
    if (!req._permsNormalized) {
      req._permsNormalized = buildNormalizedPermSet(req);
    }

    if (req._permsNormalized.has(want)) return next();
    return res.status(403).json({ ok: false, message: 'Prohibido' });
  };
}

module.exports = { requireDBPermission };
