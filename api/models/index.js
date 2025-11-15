const fs = require('fs');
const path = require('path');

module.exports = (sequelize) => {
  const { DataTypes } = require('sequelize');

  const modelsDir = __dirname;

  // 1) Carga todos los archivos de modelo en esta carpeta excepto este index
  fs.readdirSync(modelsDir)
    .filter(file =>
      file !== 'index.js' &&
      !file.startsWith('_') &&
      (file.endsWith('.js') || file.endsWith('.cjs')))
    .forEach(file => {
      const def = require(path.join(modelsDir, file));

      // Soporta los dos estilos comunes:
      // - module.exports = (sequelize, DataTypes) => { return sequelize.define(...) }
      // - class ModelName extends Model { static init(...) {} }
      if (typeof def === 'function') {
        // estilo factory (el que ya usas)
        def(sequelize, DataTypes);
      } else if (def && typeof def.init === 'function') {
        // estilo class Model.init(...)
        def.init(sequelize, DataTypes); // si tu clase define init(sequelize, DataTypes)
      } else if (def && def.default && typeof def.default === 'function') {
        // por si llega transpiled (export default)
        def.default(sequelize, DataTypes);
      } else {
        // opcional: avisa si un archivo no fue reconocido
        console.warn(`[models] No se pudo inicializar: ${file}`);
      }
    });

  // 2) Ejecuta asociaciones si el modelo las define
  const { models } = sequelize;
  Object.values(models).forEach(m => {
    if (typeof m.associate === 'function') {
      m.associate(models);
    }
  });

  // 3) (Opcional) Hooks estáticos por modelo
  Object.values(models).forEach(m => {
    if (typeof m.attachHooks === 'function') {
      m.attachHooks(sequelize);
    }
  });

  return sequelize;
};
