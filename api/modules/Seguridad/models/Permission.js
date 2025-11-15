module.exports = (sequelize, DataTypes) => {
  const Permission = sequelize.define('Permission', {
    id:   { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, crud: { list: true, }  },
    resource: { type: DataTypes.STRING(80), allowNull: false, crud: { list: true, create: true, update: true, }  },
    action:   { type: DataTypes.ENUM('list','read','create','update','delete'), allowNull: false, crud: { list: true, create: true, update: true, }  },
    description: {type: DataTypes.STRING(200), crud: { list: true, create: true, update: true, } }
  }, { tableName: 'permissions', timestamps: false });

  Permission.associate = ({ Role, RolePermission }) => {
    Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permissionId', otherKey: 'roleId' });
  };

  return Permission;
};
