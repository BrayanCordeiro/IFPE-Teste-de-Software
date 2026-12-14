const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
    notEmpty: { msg: 'O nome do usuario não pode estar vazio'},
      len: {
        args: [2, 100],
        msg: 'O nome do usuario deve ter entre 2 e 100 caracteres'
      }
    } 
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: 'O e-mail informado não pode estar vazio'
      },
      isEmail: {
        msg: 'O e-mail não está no formato correto'
      }
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  loginAttempts: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  lockUntil: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;