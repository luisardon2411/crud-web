module.exports = (sequelize, DataTypes) => {
  const PerfilNutricional = sequelize.define('PerfilNutricional', {
    id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    pacienteId:    { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    objetivo:      { type: DataTypes.ENUM('mantenimiento','perdida_peso','ganancia_musculo','salud_metabolica'),
                     allowNull: false, defaultValue: 'mantenimiento', crud: { list: true, create: true, update: true } },
    actividad:     { type: DataTypes.ENUM('sedentario','ligero','moderado','alto','atleta'),
                     allowNull: false, defaultValue: 'sedentario', crud: { list: true, create: true, update: true } },
    kcalObjetivo:  { type: DataTypes.INTEGER, allowNull: true, crud: { list: true, create: true, update: true } },
    protG:         { type: DataTypes.DECIMAL(8,2), allowNull: true, crud: { list: true, create: true, update: true } },
    grasaG:        { type: DataTypes.DECIMAL(8,2), allowNull: true, crud: { list: true, create: true, update: true } },
    carbG:         { type: DataTypes.DECIMAL(8,2), allowNull: true, crud: { list: true, create: true, update: true } },
    alergiasJson:  { type: DataTypes.JSON, allowNull: true, crud: { list: false, create: true, update: true } },
    restriccionesJson: { type: DataTypes.JSON, allowNull: true, crud: { list: false, create: true, update: true } },
    activo:        { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, { tableName: 'perfiles_nutricionales', paranoid: true, indexes: [{ unique: true, fields: ['pacienteId'] }], relaciones: {
    paciente: {
      id: 'pacienteId',
      mostrar: ['nombres', 'apellidos'],
      crud: { read: true, create: true, delete: true }
    }
  } });

  PerfilNutricional.associate = (models) => {
    PerfilNutricional.belongsTo(models.Paciente, { foreignKey: 'pacienteId', as: 'paciente' });
  };
  return PerfilNutricional;
};
