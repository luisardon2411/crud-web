module.exports = (sequelize, DataTypes) => {
  const PorcionAlimento = sequelize.define('PorcionAlimento', {
    id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    alimentoId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    etiqueta:   { type: DataTypes.STRING(120), allowNull: false, crud: { list: true, create: true, update: true } },
    gramos:     { type: DataTypes.DECIMAL(10,3), allowNull: true, crud: { list: true, create: true, update: true } },
    mililitros: { type: DataTypes.DECIMAL(10,3), allowNull: true, crud: { list: true, create: true, update: true } },
    factor:     {
      type: DataTypes.DECIMAL(10,4),
      allowNull: true,
      crud: { list: true, create: true, update: true }
    },
    activo:     { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, {
    tableName: 'porciones_alimento',
    paranoid: true,
    indexes: [{ fields: ['alimentoId'] }]
  });

  PorcionAlimento.associate = (models) => {
    PorcionAlimento.belongsTo(models.Alimento, { foreignKey: 'alimentoId', as: 'alimento' });
  };

  return PorcionAlimento;
};
