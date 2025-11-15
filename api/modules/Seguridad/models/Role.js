module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    id:   { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true, create: true, update: true, }  },
    name: { type: DataTypes.STRING(60), unique: true, allowNull: false, crud: { list: true, create: true, update: true, }  },
    description: {type: DataTypes.STRING(200), crud: { list: true, create: true, update: true, }}
  }, { tableName: 'roles', timestamps: false });

  Role.associate = (models) => {
    Role.hasMany(models.UserRole, { foreignKey: 'roleId', as: 'userRoles' });
    Role.belongsToMany(models.Usuario, {
      through: models.UserRole,
      foreignKey: 'roleId',
      otherKey: 'userId',
      as: 'users'
    });

    if (models.RolePermission && models.Permission) {
      Role.belongsToMany(models.Permission, {
        through: models.RolePermission,
        foreignKey: 'roleId',
        otherKey: 'permissionId',
        as: 'permissions'
      });
    }
  };

  return Role;
};
