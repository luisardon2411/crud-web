module.exports = (sequelize, DataTypes) => {
  const RecomendacionNutriente = sequelize.define('RecomendacionNutriente', {
    id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    nutrienteId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    edadMinMeses:{ type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    edadMaxMeses:{ type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    sexo:        { type: DataTypes.ENUM('NA', 'M', 'F'), allowNull: false, defaultValue: 'NA', crud: { list: true, create: true, update: true } },
    etapa:       { type: DataTypes.ENUM('no_aplica', 'embarazo', 'lactancia'), allowNull: false, defaultValue: 'no_aplica', crud: { list: true, create: true, update: true } },
    valor:       { type: DataTypes.DECIMAL(12,6), allowNull: false, crud: { list: true, create: true, update: true } },
    unidad:      { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'g', crud: { list: true, create: true, update: true } },
    fuente:      { type: DataTypes.STRING(120), allowNull: true, crud: { list: true, create: true, update: true } },
    activo:      { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, {
    tableName: 'recomendaciones_nutriente',
    paranoid: true,
    indexes: [
      { name: 'uniq_rdi_nut_edad_sexo_etapa', unique: true, fields: ['nutrienteId', 'edadMinMeses', 'edadMaxMeses', 'sexo', 'etapa'] }
    ]
  });

  RecomendacionNutriente.associate = (models) => {
    RecomendacionNutriente.belongsTo(models.Nutriente, { foreignKey: 'nutrienteId', as: 'nutriente' });
  };

  return RecomendacionNutriente;
};
