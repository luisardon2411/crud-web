module.exports = (sequelize, DataTypes) => {
  const Paciente = sequelize.define('Paciente', {
    id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, crud: { list: true } },
    // Si un paciente está ligado a una cuenta de usuario del sistema (opcional)
    usuarioId:     { type: DataTypes.INTEGER, allowNull: true, crud: { list: true, create: true, update: true } },

    nombres:       { type: DataTypes.STRING(120), allowNull: false, crud: { list: true, create: true, update: true } },
    apellidos:     { type: DataTypes.STRING(120), allowNull: true,  crud: { list: true, create: true, update: true } },
    sexo:          { type: DataTypes.ENUM('NA','M','F'), allowNull: false, defaultValue: 'NA', crud: { list: true, create: true, update: true } },
    fechaNacimiento:{ type: DataTypes.DATEONLY, allowNull: true, crud: { list: true, create: true, update: true } },

    alturaCm:      { type: DataTypes.DECIMAL(6,2), allowNull: true, crud: { list: true, create: true, update: true } },
    pesoKg:        { type: DataTypes.DECIMAL(6,2), allowNull: true, crud: { list: true, create: true, update: true } },

    activo:        { type: DataTypes.BOOLEAN, defaultValue: true, crud: { list: true, update: true } },
  }, {
    tableName: 'pacientes',
    paranoid: true,
    indexes: [
      { fields: ['usuarioId'] },
      { fields: ['sexo'] }
    ],
    relaciones: {
      usuario: {
        id: 'usuarioId',
        mostrar: ['nombre', 'username','email'],
        crud: { read: true, update: true, delete: true }
      }
    }
  });

  Paciente.associate = (models) => {
    // Relación opcional con tu Usuario
    Paciente.belongsTo(models.Usuario, { foreignKey: 'usuarioId', as: 'usuario' });
    Paciente.hasMany(models.MedicionAntropometrica, { foreignKey: 'pacienteId', as: 'mediciones' });
    Paciente.hasMany(models.RegistroIngesta,       { foreignKey: 'pacienteId', as: 'ingestas' });
    Paciente.hasOne(models.PerfilNutricional,      { foreignKey: 'pacienteId', as: 'perfil' });
  };

  return Paciente;
};
