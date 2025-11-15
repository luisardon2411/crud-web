module.exports = (sequelize, DataTypes) => {
  const Menu = sequelize.define('Menu', {
    id:   { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    code: { type: DataTypes.STRING(50), unique: true, allowNull: false, crud: { list: true, create: true, update: true, }  },
    name: { type: DataTypes.STRING(100), allowNull: false, crud: { list: true, create: true, update: true, }  },
    description: {type: DataTypes.STRING(200), crud: { list: true, create: true, update: true, } }
  }, { tableName: 'menus', timestamps: false });

  Menu.associate = (models) => {
    Menu.hasMany(models.MenuItem, { foreignKey: 'menuId', as: 'items' });
  };
  return Menu;
};
