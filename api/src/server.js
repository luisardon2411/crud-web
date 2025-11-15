// api/src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const methodOverride = require('method-override');
const fs = require('fs');
const path = require('path');

const { sequelize, loadModels } = require('./db/sequelize');
const { attachSequelize } = require('./db/modelsRegistry');
const { buildApp } = require('./app');

// Middlewares RBAC
const { authenticate } = require('./middlewares/auth');
const { withPerms } = require('./middlewares/withPerms');

const PORT = process.env.PORT || 4500;
const MODULES_DIR = process.env.MODULES_DIR || './modules';

(async () => {
  try {
    // 1) DB + modelos
    await sequelize.authenticate();
    loadModels();
    attachSequelize(sequelize);

    await sequelize.sync({ alter: false });

    // 2) App base
    const app = express();
    app.use(cors({ origin: true, credentials: true }));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(methodOverride('_method'));

    // 3) Salud pública
    app.get('/health', (_req, res) => res.json({ ok: true }));

    // 4) Módulo Seguridad (público): /seguridad/login, /seguridad/registrar, etc.
    const segCtrl = path.join(process.cwd(), MODULES_DIR, 'Seguridad', 'controller.js');
    if (fs.existsSync(segCtrl)) {
      const { createModuleRouter } = require(segCtrl);
      app.use('/seguridad', createModuleRouter({ sequelize }));
    }

    // 5) API protegida con JWT + RBAC desde BD
    const apiApp = buildApp(sequelize);
    app.use('/api',
      authenticate,               // valida JWT -> req.user
      await withPerms(sequelize), // carga permisos -> req.perms (Set "Recurso:accion")
      apiApp
    );

    // 6) Arranque
    app.listen(PORT, () => {
      console.log(`API CRUD con RBAC en http://localhost:${PORT}/api`);
    });
  } catch (e) {
    console.error('No se pudo iniciar:', e);
    process.exit(1);
  }
})();
