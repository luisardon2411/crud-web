// Registro global de modelos para poder usar modelos.Usuario, modelos.Role, etc.
let _sequelize = null;

function attachSequelize(sequelize) {
  _sequelize = sequelize;
}

function getSequelize() {
  if (!_sequelize) throw new Error('[modelsRegistry] Sequelize aún no está adjunto.');
  return _sequelize;
}

// Proxy que resuelve dinámicamente modelos.<NombreModelo>
const modelos = new Proxy({}, {
  get(_target, prop) {
    const s = getSequelize();
    const m = s.models[prop];
    if (!m) {
      // sugerencia útil para debug
      const disponibles = Object.keys(s.models).join(', ') || '(ninguno)';
      throw new Error(`[modelsRegistry] Modelo "${String(prop)}" no encontrado. Disponibles: ${disponibles}`);
    }
    return m;
  },
  // opcional: para Object.keys(modelos) -> lista los modelos
  ownKeys() {
    const s = getSequelize();
    return Reflect.ownKeys(s.models);
  },
  getOwnPropertyDescriptor(_t, prop) {
    return { configurable: true, enumerable: true, value: this.get?.(_t, prop) };
  }
});

module.exports = { attachSequelize, getSequelize, modelos };
