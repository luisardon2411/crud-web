module.exports = (sequelize, DataTypes) => {
  const MenuItemPermission = sequelize.define('MenuItemPermission', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: false, }  },
    menuItemId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: false, create: true, update: true, }  },
    permissionId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: false, create: true, update: true, }  }
  }, { tableName: 'menu_item_permissions', timestamps: false, crud: { list: false, create: true, update: true, }  });

  MenuItemPermission.associate = (models) => {
    MenuItemPermission.belongsTo(models.MenuItem,   { foreignKey: 'menuItemId', as: 'item' });
    MenuItemPermission.belongsTo(models.Permission, { foreignKey: 'permissionId', as: 'permission' });
  };

  return MenuItemPermission;
};
