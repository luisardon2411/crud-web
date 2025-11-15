module.exports = (sequelize, DataTypes) => {
  const Alimento = sequelize.define('Alimento', {
    id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: false } },
    nombre:   { type: DataTypes.STRING(150), allowNull: false, unique: true, crud: { list: false, create: true, update: true } },
    marca:    { type: DataTypes.STRING(120), allowNull: true, crud: { list: true, create: true, update: true } },
    codigoBarras: { type: DataTypes.STRING(64), allowNull: true, unique: true, crud: { list: true, create: true, update: true } },
    categoriaId: { type: DataTypes.INTEGER, allowNull: true, crud: { list: true, create: true, update: true } },
    porcionBase: { type: DataTypes.DECIMAL(10,3), allowNull: false, defaultValue: 100.000, crud: { list: true, create: true, update: true } },
    unidadBase:  { type: DataTypes.ENUM('g', 'ml', 'unidad'), allowNull: false, defaultValue: 'g', crud: { list: true, create: true, update: true } },
    activo:      { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, {
    tableName: 'alimentos',
    paranoid: true,

    // SOLO belongsTo (el FK está en este modelo)
    relaciones: {
      categoria: {
        id: 'categoriaId',
        mostrar: ['id', 'descripcion'],
        crud: { read: true, update: true, delete: true }
      }
    }
  });

  Alimento.associate = (models) => {
    // belongsTo (tiene sentido en relaciones)
    Alimento.belongsTo(models.CategoriaAlimento, { foreignKey: 'categoriaId', as: 'categoria' });

    // N:M (no entra en 'relaciones' de belongsTo / 1:M)
    Alimento.belongsToMany(models.Nutriente, {
      through: models.AlimentoNutriente,
      foreignKey: 'alimentoId',
      otherKey: 'nutrienteId',
      as: 'nutrientes'
    });

    // hasMany (no declarar en 'relaciones' porque el FK no está en este modelo)
    Alimento.hasMany(models.PorcionAlimento, { foreignKey: 'alimentoId', as: 'porciones' });
  };

  return Alimento;
};
