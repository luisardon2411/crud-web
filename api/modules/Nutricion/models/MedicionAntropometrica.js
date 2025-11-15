module.exports = (sequelize, DataTypes) => {
  const MedicionAntropometrica = sequelize.define('MedicionAntropometrica', {
    id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    pacienteId: { type: DataTypes.INTEGER, allowNull: false, crud: { list: true, create: true, update: true } },
    fecha:      { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, crud: { list: true, create: true, update: true } },
    pesoKg:     { type: DataTypes.DECIMAL(6,2), allowNull: true, crud: { list: true, create: true, update: true } },
    alturaCm:   { type: DataTypes.DECIMAL(6,2), allowNull: true, crud: { list: true, create: true, update: true } },
    imc:        { type: DataTypes.DECIMAL(6,2), allowNull: true, crud: { list: true, create: true, update: true } },
    cinturaCm:  { type: DataTypes.DECIMAL(6,2), allowNull: true, crud: { list: true, create: true, update: true } },
    grasaPct:   { type: DataTypes.DECIMAL(5,2), allowNull: true, crud: { list: true, create: true, update: true } },
    notas:      { type: DataTypes.STRING(255),  allowNull: true, crud: { list: true, create: true, update: true } },
  }, { tableName: 'mediciones_antropometricas', paranoid: true, indexes: [{ fields: ['pacienteId','fecha'] }] });

  MedicionAntropometrica.associate = (models) => {
    MedicionAntropometrica.belongsTo(models.Paciente, { foreignKey: 'pacienteId', as: 'paciente' });
  };
  return MedicionAntropometrica;
};
