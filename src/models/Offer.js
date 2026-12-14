const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Offer = sequelize.define('Offer', {
  name: { 
    type: DataTypes.STRING, 
    allowNull: false,
    validate: {
    notEmpty: { msg: 'O nome da oferta não pode estar vazio'},
      len: {
        args: [2, 120],
        msg: 'O nome da oferta deve ter entre 2 e 120 caracteres'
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
  originalPrice: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false ,
    validate: {
      min: {
        args: [0],
        msg: 'O preço original não pode ser negativo'
      }
    }
  },
  discount: { 
    type: DataTypes.STRING, 
    defaultValue: '-0%',
    validate: {
      validateDiscount(value) {
        if (!value) return;

        if (value.includes('+')) {
          throw new Error('O desconto não pode conter operador positivo');
        }

        const matcher = value.match(/^-(\d+(?:\.\d+)?)%$/);
        if (!matcher) {
          throw new Error('Formato de desconto fora do padrão estabelecido');
        }

        const numberValue = parseFloat(matcher[1]);
        if (numberValue > 100) {
          throw new Error('O desconto aplicado não deve ser maior do que 100%');
        }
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
  tableName: 'offers',
  timestamps: true // Cria as colunas createdAt e updatedAt automaticamente
});

module.exports = Offer;