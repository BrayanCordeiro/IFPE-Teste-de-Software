const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const MAX_ATTEMPTS = 3;
const LOCK_TIME_MS = 15 * 60 * 1000;

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

  
    const userExists = await User.findOne({ where: { email } });
    
    if (userExists) {
      return res.status(400).json({ error: 'E-mail já cadastrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({ 
      success: true, 
      message: 'Usuário cadastrado com sucesso', 
      user: { id: user.id, name: user.name, email: user.email } 
    });
  } catch (error) {
    res.status(400).json({ error: 'Erro ao cadastrar usuario', details: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json(
        {
          error: 'Preencha email e senha corretamente'
        }
      );
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      const minutosRestantes = Math.ceil((user.lockUntil - new Date()) / 60000);
      return res.status(429).json({
        error: `Conta temporariamente bloqueada. Tente novamente em ${minutosRestantes} minuto(s).`
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      const attempts = (user.lockUntil && user.lockUntil <= new Date())
        ? 1
        : (user.loginAttempts || 0) + 1;

      const updateData = { loginAttempts: attempts, lockUntil: null };

      if (attempts >= MAX_ATTEMPTS) {
        updateData.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
        await user.update(updateData);

        return res.status(429).json({
          error: 'Número máximo de tentativas excedido. Conta bloqueada por 15 minutos.'
        });
      }

      await user.update(updateData);

      return res.status(401).json({
        error: `Credenciais inválidas. Tentativas restantes: ${MAX_ATTEMPTS - attempts}`
      });
    }

    if (user.loginAttempts > 0 || user.lockUntil) {
      await user.update({ loginAttempts: 0, lockUntil: null });
    }

    res.json({
      success: true,
      message: 'Login realizado',
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro no servidor ao realizar login', details: error.message });
  }
});

module.exports = router;