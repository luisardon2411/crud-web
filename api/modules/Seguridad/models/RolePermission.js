module.exports = (sequelize, DataTypes) => {
  const RolePermission = sequelize.define('RolePermission', {
    roleId:       { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    permissionId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true }
  }, { tableName: 'role_permissions', timestamps: false });

  RolePermission.associate = (models) => {
    RolePermission.belongsTo(models.Role,       { foreignKey: 'roleId',       as: 'role' });
    RolePermission.belongsTo(models.Permission, { foreignKey: 'permissionId', as: 'permission' });
  };

  return RolePermission;
};
