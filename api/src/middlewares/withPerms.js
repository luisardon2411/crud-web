async function withPerms(sequelize) {
  return async (req, _res, next) => {
    if (!req.user?.sub) { req.perms = new Set(); return next(); }
    const userId = req.user.sub;

    const rows = await sequelize.query(
      `SELECT DISTINCT p.resource, p.action
       FROM user_roles ur
       JOIN role_permissions rp ON rp.roleId = ur.roleId
       JOIN permissions p ON p.id = rp.permissionId
       WHERE ur.userId = ?`,
      { replacements: [userId], type: sequelize.QueryTypes.SELECT }
    );

    req.perms = new Set(rows.map(r => `${r.resource}:${r.action}`));
    next();
  };
}

module.exports = { withPerms };
