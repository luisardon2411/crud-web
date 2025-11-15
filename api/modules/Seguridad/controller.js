const express = require('express');

function createModuleRouter({ sequelize }) {
  const router = express.Router();
  const svc = require('./services')({ sequelize });
  const { Usuario } = sequelize.models;

  // -------- middleware auth local --------
  function requireAuth(req, res, next) {
    try {
      const h = req.headers.authorization || '';
      const token = h.startsWith('Bearer ') ? h.slice(7) : null;
      if (!token) return res.status(401).json({ ok:false, message:'No autorizado' });
      const data = svc.verifyToken(token);
      req.userId = data.sub;
      req.jwt = data;
      next();
    } catch (e) {
      return res.status(401).json({ ok:false, message:'Token inválido' });
    }
  }

  // -------- LOGIN --------
  // POST /seguridad/login  { login, password }
  router.post('/login', async (req, res, next) => {
    try {
      const { login, password } = req.body || {};
      if (!login || !password) return res.status(400).json({ ok: false, message: 'Faltan credenciales' });

      const user = await svc.findUserByLogin(login);
      if (!user || !user.activo) return res.status(401).json({ ok: false, message: 'Usuario/clave inválidos' });

      const valid = await svc.verifyPassword(password, user.passwordHash);
      if (!valid) return res.status(401).json({ ok: false, message: 'Usuario/clave inválidos' });

      const roles   = await svc.getUserRoles(user.id);
      const roleIds = await svc.getUserRoleIds(user.id);
      const perms   = await svc.getUserPermissionKeys(user.id);

      const token = svc.signToken({ sub: user.id, email: user.email, roles });
      res.json({
        ok: true,
        token,
        user: { id: user.id, email: user.email, username: user.username, roles, roleIds, perms }
      });
    } catch (e) { next(e); }
  });

  // -------- REGISTRAR --------
  // POST /seguridad/registrar  { username, email, nombre, password }
  router.post('/registrar', async (req, res, next) => {
    try {
      const { username, email, nombre, password } = req.body || {};
      if (!username || !email || !nombre || !password) {
        return res.status(400).json({ ok: false, message: 'Datos incompletos' });
      }
      const exists = await Usuario.findOne({ where: { email } }) || await Usuario.findOne({ where: { username } });
      if (exists) return res.status(409).json({ ok: false, message: 'Usuario ya existe' });

      const passwordHash = await svc.hashPassword(password);
      const created = await Usuario.create({ username, email, nombre, passwordHash, activo: true });
      // rol por defecto (opcional)
      await svc.ensureDefaultRole(created.id, 'user');

      res.status(201).json({ ok: true, userId: created.id });
    } catch (e) { next(e); }
  });

  // -------- CAMBIAR PASSWORD --------
  // POST /seguridad/cambiar-password  { login, oldPassword, newPassword }
  router.post('/cambiar-password', async (req, res, next) => {
    try {
      const { login, oldPassword, newPassword } = req.body || {};
      const user = await svc.findUserByLogin(login);
      if (!user) return res.status(404).json({ ok: false, message: 'Usuario no encontrado' });
      const valid = await svc.verifyPassword(oldPassword, user.passwordHash);
      if (!valid) return res.status(401).json({ ok: false, message: 'Clave actual inválida' });

      user.passwordHash = await svc.hashPassword(newPassword);
      await user.save();
      res.json({ ok: true, message: 'Password actualizado' });
    } catch (e) { next(e); }
  });

  // -------- ME (opcional) --------
  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const user = await Usuario.findByPk(req.userId, { attributes: ['id','email','username','nombre','activo'] });
      if (!user) return res.status(404).json({ ok:false, message:'No encontrado' });

      const roles   = await svc.getUserRoles(req.userId);
      const roleIds = await svc.getUserRoleIds(req.userId);
      const perms   = await svc.getUserPermissionKeys(req.userId);

      res.json({ ok:true, user, roles, roleIds, perms });
    } catch (e) { next(e); }
  });

  // GET /seguridad/menu?code=main
  // Lógica: visible si (rol permitido) O (permiso permitido). Cambia a AND si lo necesitas.
  router.get('/menu', requireAuth, async (req, res, next) => {
    try {
      const code = String(req.query.code || 'main');
      const roleIds = await svc.getUserRoleIds(req.userId);
      const permKeys = await svc.getUserPermissionKeys(req.userId);
      const tree = await svc.menuForUser({
        menuCode: code,
        userRoleIds: roleIds,
        userPermSet: new Set(permKeys),
        policy: 'OR'
      });
      res.json({ ok:true, data: tree });
    } catch (e) { next(e); }
  });

  return router;
}

module.exports = { createModuleRouter };
