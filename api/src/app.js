// api/src/app.js
const express = require('express');
const slugify = require('slugify');
const fs = require('fs');
const path = require('path');
const { createCrudRouter } = require('./routes/crudRouter');

const MODULES_DIR = process.env.MODULES_DIR || './modules';

// === Config: defaults estrictos (todo false) ===
const STRICT_DEFAULTS = true;

// --- helper: fusiona CRUD de atributo con defaults (todo en false)
function attrCrud(meta) {
  const defaults = { read: false, list: false, create: false, update: false };
  const merged = { ...defaults, ...(meta.crud || {}) };
  return merged;
}

// -- util: lista bases de archivo .js válidas (sin index/_*) --
function modelFileBasesIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(d => d.isFile())
    .map(d => d.name)
    .filter(n => n.endsWith('.js') && n !== 'index.js' && !n.startsWith('_'))
    .map(n => n.replace(/\.js$/, ''));
}

// -- util: resolver modelo de Sequelize por nombre o slug --
function resolveSequelizeModel(sequelize, baseName) {
  let model = sequelize.models[baseName];
  if (model) return model;

  const lower = baseName.toLowerCase();
  model = Object.values(sequelize.models).find(m => m.name.toLowerCase() === lower);
  if (model) return model;

  const targetSlug = slugify(baseName, { lower: true, strict: true });
  model = Object.values(sequelize.models).find(
    m => slugify(m.name, { lower: true, strict: true }) === targetSlug
  );

  return model || null;
}

// === helpers para serializar tipos (sin toSql/String) ===
function serializeType(dt) {
  if (!dt) return 'unknown';
  return dt.key || dt.constructor?.key || 'unknown'; // STRING, INTEGER, ENUM, etc.
}
function enumValuesOf(dt) {
  const v = dt?.options?.values || dt?.values;
  return Array.isArray(v) ? v : undefined;
}

function buildApp(sequelize) {
  const app = express();
  const exposed = []; // [{ module, models:[{name, slug, paranoid}] }]

  const modulesPath = path.resolve(process.cwd(), MODULES_DIR);
  const modules = fs.existsSync(modulesPath)
    ? fs.readdirSync(modulesPath, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
    : [];

  // --- META por módulo + modelo (evita choque con /:id) ---
  app.get('/:module/:slug/__meta', (req, res) => {
    const { module: modName, slug } = req.params;

    const model = Object.values(sequelize.models).find(
      m => slugify(m.name, { lower: true, strict: true }) === slug
    );

    if (!model) return res.status(404).json({ ok: false, message: 'Modelo no encontrado' });

    const attrs = {};
    for (const [k, meta] of Object.entries(model.rawAttributes)) {
      if (meta.primaryKey && !('crud' in meta)) meta._autoPrimaryKey = true;
      attrs[k] = {
        type: serializeType(meta.type),
        enumValues: enumValuesOf(meta.type),
        allowNull: meta.allowNull !== false,
        primaryKey: !!meta.primaryKey,
        autoIncrement: !!meta.autoIncrement,
        crud: attrCrud(meta)
      };
    }

    // Acciones base; RBAC puede recortar con req.perms
    const baseActions = ['list', 'read', 'create', 'update', 'delete'];
    const modelSlug = slugify(model.name, { lower: true, strict: true });

    const allowed = req.perms
      ? baseActions.filter(a => {
          // acepta tanto "ModelName:action" como "model-slug:action"
          return req.perms.has(`${model.name}:${a}`) || req.perms.has(`${modelSlug}:${a}`);
        })
      : baseActions;

    const primaryKey =
      model.primaryKeyAttribute ||
      Object.values(model.rawAttributes).find(a => a.primaryKey)?.fieldName ||
      'id';

    return res.json({
      ok: true,
      module: modName,
      name: model.name,
      slug,
      primaryKey,
      paranoid: !!model.options.paranoid,
      attributes: attrs,
      allowedActions: allowed
    });
  });

  // --- MONTAR CADA MÓDULO (solo sus modelos bajo /<module>/<slug>) ---
  for (const modName of modules) {
    const base = '/' + slugify(modName, { lower: true, strict: true });
    const modelsInModule = [];

    // leer SOLO los modelos declarados en el módulo
    const moduleRoot = path.join(modulesPath, modName);
    const modelsDir = path.join(moduleRoot, 'models'); // ./modules/<Modulo>/models
    const modelBases = modelFileBasesIn(fs.existsSync(modelsDir) ? modelsDir : moduleRoot);

    for (const baseName of modelBases) {
      const model = resolveSequelizeModel(sequelize, baseName);
      if (!model) {
        console.warn(
          `[app] Modelo "${baseName}" declarado en módulo "${modName}" no está registrado en Sequelize. Se omite.`
        );
        continue;
      }

      const slug = slugify(model.name, { lower: true, strict: true });
      app.use(`${base}/${slug}`, createCrudRouter(model));
      modelsInModule.push({ name: model.name, slug, paranoid: !!model.options.paranoid });
    }

    // Rutas adicionales del módulo (opcionales)
    const controllerFile = path.join(modulesPath, modName, 'controller.js');
    if (fs.existsSync(controllerFile)) {
      const ctrl = require(controllerFile);
      if (typeof ctrl.createModuleRouter === 'function') {
        app.use(base, ctrl.createModuleRouter({ sequelize }));
      }
    }

    exposed.push({ module: modName, models: modelsInModule });
  }

  // Índice
  app.get('/', (_req, res) => res.json({ ok: true, modules: exposed }));

  // Handler de errores (middleware de 4 args)
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('ERROR:', err);
    res.status(500).json({ ok: false, message: err.message });
  });

  return app;
}

module.exports = { buildApp };
