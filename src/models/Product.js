const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Product = sequelize.define('Product', {
  name: { 
    type: DataTypes.STRING, 
    allowNull: false,
    validate: {
    notEmpty: { msg: 'O nome do produto não pode estar vazio'},
      len: {
        args: [2, 120],
        msg: 'O nome do produto deve ter entre 2 e 120 caracteres'
      }
    } 
  },
  price: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false,
    validate: {
      min: {
        args: [0],
        msg: 'O preço não pode ser negativo'
      }
    }
  },
  category: { 
    type: DataTypes.STRING, 
    allowNull: false,
    validate: {
    notEmpty: { msg: 'O nome da categoria não pode estar vazio'},
      len: {
        args: [2, 60],
        msg: 'O nome da categoria deve ter entre 2 e 60 caracteres'
      }
    } 
  },
  glow: { 
    type: DataTypes.STRING, 
    defaultValue: 'var(--primary)' 
  }
}, {
  tableName: 'products',
  timestamps: true 
});

module.exports = Product;