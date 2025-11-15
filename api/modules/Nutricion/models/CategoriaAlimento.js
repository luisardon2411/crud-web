module.exports = (sequelize, DataTypes) => {
  const CategoriaAlimento = sequelize.define('CategoriaAlimento', {
    id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    nombre:   { type: DataTypes.STRING(120), allowNull: false, unique: true, crud: { list: true, create: true, update: true } },
    descripcion: { type: DataTypes.STRING(255), allowNull: true, crud: { list: true, create: true, update: true } },
    activo:   { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, { tableName: 'categorias_alimento', paranoid: true });

  CategoriaAlimento.associate = (models) => {
    CategoriaAlimento.hasMany(models.Alimento, { foreignKey: 'categoriaId', as: 'alimentos' });
  };

  return CategoriaAlimento;
};
