const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

const {
  DB_DIALECT = 'mysql',
  DB_HOST = '127.0.0.1',
  DB_PORT = '3306',
  DB_NAME,
  DB_USER,
  DB_PASS,
  MODULES_DIR = './modules',
  MODELS_EXCLUDE
} = process.env;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
  host: DB_HOST, port: DB_PORT, dialect: DB_DIALECT, logging: false
});

function loadModels() {
  const modulesPath = path.resolve(process.cwd(), MODULES_DIR);
  const exRegex = MODELS_EXCLUDE ? new RegExp(MODELS_EXCLUDE) : null;
  const { DataTypes } = require('sequelize');

  const initModelFile = (full, rel) => {
    if (exRegex && exRegex.test(rel)) return;
    const mod = require(full);
    if (typeof mod === 'function') mod(sequelize, DataTypes);
    else if (mod && typeof mod.default === 'function') mod.default(sequelize, DataTypes);
    else if (mod && typeof mod.init === 'function') mod.init(sequelize, DataTypes);
    else console.warn(`[models] No se pudo inicializar: ${rel}`);
  };

  // 1) Cargar modelos desde cada módulo
  if (fs.existsSync(modulesPath)) {
    const modules = fs.readdirSync(modulesPath, { withFileTypes: true })
      .filter(d => d.isDirectory());

    for (const m of modules) {
      const modelsDir = path.join(modulesPath, m.name, 'models');
      if (!fs.existsSync(modelsDir)) continue;
      const files = fs.readdirSync(modelsDir, { withFileTypes: true })
        .filter(f => f.isFile() && f.name.endsWith('.js') && f.name !== 'index.js' && !f.name.startsWith('_'));
      for (const f of files) {
        const full = path.join(modelsDir, f.name);
        const rel = path.relative(modulesPath, full);
        initModelFile(full, rel);
      }
    }
  }

  // 3) Asociaciones y hooks
  const { models } = sequelize;
  Object.values(models).forEach(m => { if (typeof m.associate === 'function') m.associate(models); });
  Object.values(models).forEach(m => { if (typeof m.attachHooks === 'function') m.attachHooks(sequelize); });
}

module.exports = { sequelize, loadModels };
