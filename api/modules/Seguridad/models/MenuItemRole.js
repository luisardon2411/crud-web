module.exports = (sequelize, DataTypes) => {
  const MenuItemRole = sequelize.define('MenuItemRole', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: false, }  },
    menuItemId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: false, create: true, update: true, }  },
    roleId:     { type: DataTypes.INTEGER, allowNull: false, crud: { list: false, create: true, update: true, }  }
  }, { tableName: 'menu_item_roles', timestamps: false });

  MenuItemRole.associate = (models) => {
    MenuItemRole.belongsTo(models.MenuItem, { foreignKey: 'menuItemId', as: 'item' });
    MenuItemRole.belongsTo(models.Role,     { foreignKey: 'roleId',     as: 'role' });
  };
  return MenuItemRole;
};
