module.exports = (sequelize, DataTypes) => {
  const Nutriente = sequelize.define('Nutriente', {
    id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    nombre:   { type: DataTypes.STRING(120), allowNull: false, unique: true, crud: { list: true, create: true, update: true } },
    tipo:     {
      type: DataTypes.ENUM('macro', 'micro', 'energia', 'otro'),
      allowNull: false,
      defaultValue: 'otro',
      crud: { list: true, create: true, update: true }
    },
    unidad:   {
      type: DataTypes.STRING(16),
      allowNull: false,
      defaultValue: 'g',
      crud: { list: true, create: true, update: true }
    },
    descripcion: { type: DataTypes.STRING(255), allowNull: true, crud: { list: true, create: true, update: true } },
    activo:   { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, { tableName: 'nutrientes', paranoid: true });

  Nutriente.associate = (models) => {
    Nutriente.belongsToMany(models.Alimento, {
      through: models.AlimentoNutriente,
      foreignKey: 'nutrienteId',
      otherKey: 'alimentoId',
      as: 'alimentos'
    });
    Nutriente.hasMany(models.RecomendacionNutriente, { foreignKey: 'nutrienteId', as: 'recomendaciones' });
  };

  return Nutriente;
};
