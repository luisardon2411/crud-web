module.exports = (sequelize, DataTypes) => {
  const MenuItem = sequelize.define('MenuItem', {
    id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: false, }  },
    menuId:  { type: DataTypes.INTEGER, allowNull: false, crud: { list: false, create: true, update: true, }  },
    parentId:{ type: DataTypes.INTEGER, crud: { list: false, create: true, update: true, }  },
    label:   { type: DataTypes.STRING(100), allowNull: false, crud: { list: false, create: true, update: true, }  },
    path:    { type: DataTypes.STRING(200), crud: { list: false, create: true, update: true, }  },
    icon:    { type: DataTypes.STRING(50), crud: { list: false, create: true, update: true, }  },
    sort:    { type: DataTypes.INTEGER, defaultValue: 0, crud: { list: false, create: true, update: true, }  },
    visible: { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: false, create: true, update: true, }  }
  }, { tableName: 'menu_items', timestamps: false });

  MenuItem.associate = (models) => {
    MenuItem.belongsTo(models.Menu,     { foreignKey: 'menuId',  as: 'menu' });
    MenuItem.belongsTo(models.MenuItem, { foreignKey: 'parentId', as: 'parent' });
    MenuItem.hasMany(models.MenuItem,   { foreignKey: 'parentId', as: 'children' });

    // visibilidad por rol (si ya tienes menu_item_roles)
    if (models.MenuItemRole && models.Role) {
      MenuItem.belongsToMany(models.Role, {
        through: models.MenuItemRole,
        foreignKey: 'menuItemId',
        otherKey: 'roleId',
        as: 'roles'
      });
    }

    // permisos requeridos (N:M)
    if (models.MenuItemPermission && models.Permission) {
      MenuItem.belongsToMany(models.Permission, {
        through: models.MenuItemPermission,
        foreignKey: 'menuItemId',
        otherKey: 'permissionId',
        as: 'permissions'
      });
    }
  };

  return MenuItem;
};
