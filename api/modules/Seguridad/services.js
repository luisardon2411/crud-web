const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { modelos, getSequelize } = require('../../src/db/modelsRegistry');

module.exports = () => {
  const {
    Usuario, UserRole, Role,
    Permission, RolePermission,
    Menu, MenuItem, MenuItemPermission, MenuItemRole
  } = modelos;
  const sequelize = getSequelize();
  const SALT_ROUNDS = 10;

  // ------- helpers menú -------
  function buildTree(items) {
    const map = new Map(items.map(i => [i.id, { ...i, children: [] }]));
    const roots = [];
    for (const n of map.values()) {
      if (n.parentId && map.has(n.parentId)) map.get(n.parentId).children.push(n);
      else roots.push(n);
    }
    const sortRec = x => { x.children.sort((a,b)=>a.sort-b.sort); x.children.forEach(sortRec); };
    roots.sort((a,b)=>a.sort-b.sort); roots.forEach(sortRec);
    return roots;
  }
  function allowedByRoles(item, userRoleIds){
    // sin restricción por rol → visible
    if (!item.roles || item.roles.length === 0) return true;
    return item.roles.some(r => userRoleIds.includes(r.id));
  }
  // Política OR: basta con un permiso
  function allowedByPerms_OR(item, userPermSet){
    if (!item.permissions || item.permissions.length === 0) return true;
    return item.permissions.some(p => userPermSet.has(`${p.resource}:${p.action}`));
  }
  // (si quieres AND, usa esta en lugar de OR)
  function allowedByPerms_AND(item, userPermSet){
    if (!item.permissions || item.permissions.length === 0) return true;
    return item.permissions.every(p => userPermSet.has(`${p.resource}:${p.action}`));
  }

  return {
    // -------- auth base --------
    async hashPassword(plain) {
      return bcrypt.hash(plain, SALT_ROUNDS);
    },

    async verifyPassword(plain, hash) {
      if (!hash) return false;
      return bcrypt.compare(plain, hash);
    },

    async findUserByLogin(login) {
      // login puede ser email o username
      const lower = String(login).toLowerCase();
      const byEmail = await Usuario.findOne({
        where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), lower)
      });
      if (byEmail) return byEmail;

      const byUser = await Usuario.findOne({
        where: sequelize.where(sequelize.fn('LOWER', sequelize.col('username')), lower)
      });
      return byUser;
    },

    async getUserRoles(userId) {
      const user = await Usuario.findByPk(userId, {
        include: [{ model: Role, as: 'roles', attributes: ['name'] }]
      });
      return user?.roles?.map(r => r.name) || [];
    },

    async getUserRoleIds(userId) {
      const rows = await UserRole.findAll({ where: { userId }, attributes: ['roleId'] });
      return rows.map(r => r.roleId);
    },

    async getUserPermissionKeys(userId) {
      // Permisos por roles del usuario
      const rows = await RolePermission.findAll({
        include: [
          // une RolePermission -> Role -> (UserRole con userId)
          { model: Role, as: 'role', attributes: ['id'], include: [
              { model: UserRole, as: 'userRoles', where: { userId }, required: true, attributes: [] }
            ]
          },
          { model: Permission, as: 'permission', attributes: ['resource','action'] }
        ]
      });
      const set = new Set();
      rows.forEach(r => {
        const p = r.permission;
        if (p?.resource && p?.action) set.add(`${p.resource}:${p.action}`);
      });
      return Array.from(set);
    },

    async ensureDefaultRole(userId, roleName='user') {
      const role = await Role.findOne({ where: { name: roleName } });
      if (!role) return;
      await UserRole.findOrCreate({ where: { userId, roleId: role.id } });
    },

    signToken(payload) {
      return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '2h'
      });
    },

    verifyToken(token) {
      return jwt.verify(token, process.env.JWT_SECRET);
    },

    // -------- menú (opción B: varios permisos por ítem) --------
    async menuForUser({ menuCode='main', userRoleIds=[], userPermSet=new Set(), policy='OR' }) {
      const menu = await Menu.findOne({
        where: { code: menuCode },
        include: [{
          model: MenuItem, as: 'items', required: false,
          include: [
            { model: Role, as: 'roles', attributes: ['id','name'], through: { attributes: [] } },
            { model: Permission, as: 'permissions', attributes: ['resource','action'], through: { attributes: [] } },
          ]
        }]
      });
      if (!menu) return [];

      const permCheck = policy === 'AND' ? allowedByPerms_AND : allowedByPerms_OR;

      const visible = (menu.items || [])
        .filter(i => i.visible !== false)
        // visible si (rol OK) O (permiso OK); si quieres Y, cambia a &&
        .filter(i => allowedByRoles(i, userRoleIds) || permCheck(i, userPermSet))
        .map(i => i.get({ plain: true }));

      return buildTree(visible);
    }
  };
};
