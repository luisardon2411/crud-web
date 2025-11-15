module.exports = (sequelize, DataTypes) => {
  const Usuario = sequelize.define('Usuario', {
    id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true, } },
    username:   { type: DataTypes.STRING(60),  unique: true, allowNull: false, crud: { list: true, create: true, update: true, } },
    email:      { type: DataTypes.STRING(120), unique: true, allowNull: false, crud: { list: true, create: true, update: true, } },
    nombre:     { type: DataTypes.STRING(120), allowNull: false, crud: { list: true, create: true, update: true, delete: true } },
    passwordHash: { type: DataTypes.STRING, allowNull: false, unique: false, crud: { list: false, create: true, update: true, } }, 
    activo:     { type: DataTypes.BOOLEAN, defaultValue: true }
  }, { tableName: 'usuarios', paranoid: true });

  Usuario.associate = (models) => {
    Usuario.hasMany(models.UserRole, { foreignKey: 'userId', as: 'userRoles' });
    Usuario.belongsToMany(models.Role, {
      through: models.UserRole,
      foreignKey: 'userId',
      otherKey: 'roleId',
      as: 'roles'
    });
  };

  return Usuario;
};
