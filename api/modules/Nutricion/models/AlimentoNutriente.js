module.exports = (sequelize, DataTypes) => {
  const AlimentoNutriente = sequelize.define('AlimentoNutriente', {
    id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    alimentoId:  { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    nutrienteId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    cantidadPor100: { type: DataTypes.DECIMAL(12,6), allowNull: false, defaultValue: 0, crud: { list: true, create: true, update: true } },
    fuente:      { type: DataTypes.STRING(120), allowNull: true, crud: { list: true, create: true, update: true } },
    exactitud:   { type: DataTypes.ENUM('estimado', 'medido', 'etiqueta'), allowNull: false, defaultValue: 'etiqueta', crud: { list: true, create: true, update: true } },
  }, {
    tableName: 'alimentos_nutrientes',
    paranoid: true,
    indexes: [
      { name: 'uniq_alim_nutr', unique: true, fields: ['alimentoId', 'nutrienteId'] }
    ]
  });

  AlimentoNutriente.associate = (models) => {
    AlimentoNutriente.belongsTo(models.Alimento, { foreignKey: 'alimentoId', as: 'alimento' });
    AlimentoNutriente.belongsTo(models.Nutriente, { foreignKey: 'nutrienteId', as: 'nutriente' });
  };

  return AlimentoNutriente;
};
