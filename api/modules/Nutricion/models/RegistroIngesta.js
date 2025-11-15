// models/RegistroIngesta.js
module.exports = (sequelize, DataTypes) => {
  const RegistroIngesta = sequelize.define('RegistroIngesta', {
    id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },

    // Claves y referencia temporal
    pacienteId:   { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    fechaHora:    { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, crud: { list: true, create: true, update: true } },

    // Fuente del alimento (catálogo) u opción libre si no existe en catálogo
    alimentoId:   { type: DataTypes.INTEGER, allowNull: true,  crud: { list: true, create: true, update: true } },
    descripcion:  { type: DataTypes.STRING(255), allowNull: true, crud: { list: true, create: true, update: true } }, // texto libre

    // Porción seleccionada y cantidad
    porcionId:    { type: DataTypes.INTEGER, allowNull: true, crud: { list: true, create: true, update: true } },
    cantidad:     { type: DataTypes.DECIMAL(10,3), allowNull: false, defaultValue: 1.000, crud: { list: true, create: true, update: true } },

    // Cantidades finales resultantes (útil para normalizar y para cálculos offline)
    gramos:       { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    mililitros:   { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },

    // Caches nutricionales (opcionales) para acelerar reportes diarios
    energiaKcal:  { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    proteinaG:    { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    grasaG:       { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    carbohidratoG:{ type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    fibraG:       { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    azucarG:      { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },
    sodioMg:      { type: DataTypes.DECIMAL(12,3), allowNull: true, crud: { list: true, create: true, update: true } },

    // Metadata
    origen:       { type: DataTypes.ENUM('manual','app','import','api'), allowNull: false, defaultValue: 'manual', crud: { list: true, create: true, update: true } },
    notas:        { type: DataTypes.STRING(255), allowNull: true, crud: { list: true, create: true, update: true } },

    activo:       { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, {
    tableName: 'registros_ingesta',
    paranoid: true,
    indexes: [
      { name: 'idx_ing_pac_fh', fields: ['pacienteId', 'fechaHora'] },
      { name: 'idx_ing_alim',   fields: ['alimentoId'] },
      { name: 'idx_ing_porc',   fields: ['porcionId'] },
    ]
  });

  RegistroIngesta.associate = (models) => {
    RegistroIngesta.belongsTo(models.Paciente,         { foreignKey: 'pacienteId', as: 'paciente' });
    RegistroIngesta.belongsTo(models.Alimento,         { foreignKey: 'alimentoId', as: 'alimento' });
    RegistroIngesta.belongsTo(models.PorcionAlimento,  { foreignKey: 'porcionId',  as: 'porcion' });
  };

  return RegistroIngesta;
};
