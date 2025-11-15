module.exports = (sequelize, DataTypes) => {
  const UserRole = sequelize.define('UserRole', {
    id:     { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    roleId: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'user_roles',
    timestamps: false,
    indexes: [{ unique: true, fields: ['userId','roleId'] }]
  });

  UserRole.associate = (models) => {
    UserRole.belongsTo(models.Usuario, { foreignKey: 'userId', as: 'user' });
    UserRole.belongsTo(models.Role,    { foreignKey: 'roleId', as: 'role' });
  };

  return UserRole;
};
