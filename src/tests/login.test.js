const request = require('supertest');
const { sequelize } = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

jest.mock('../models/User');
jest.mock('bcryptjs');

describe('Testes de caixa branca para autenticação de usuário (/api/login)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('[PE-LOGIN-04] – Deve rejeitar autenticação com e-mail ausente', async () => {

    User.findOne.mockResolvedValue(null)

    const response = await request(app)
      .post('/api/login')
      .send({
        email: null,
        password: 'hashed_password',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Preencha email e senha corretamente');
  });

  it('[PE-LOGIN-04] – Deve rejeitar autenticação com senha ausente', async () => {

    User.findOne.mockResolvedValue(null)

    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'qualquer@email.com',
        password: null,
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Preencha email e senha corretamente');
  });

  it('[CT-UNI-06] – Deve rejeitar autenticação com e-mail não cadastrado', async () => {

    User.findOne.mockResolvedValue(null)

    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'inexistente@email.com',
        password: 'hashed_password',
      });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Credenciais inválidas');
  });

  it('[CT-UNI-05] – Deve autenticar usuário com login e senha válida', async () => {
    const mockUser = {
      id: 1,
      email: 'usuarioauth@email.com',
      name: 'usuarioauth',
      password: 'Senha123',
      loginAttempts: 0,
      lockUntil: null,
      update: jest.fn().mockResolvedValue(true),
    };

    User.findOne.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);

    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'usuarioauth@email.com',
        password: 'Senha123',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Login realizado');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user.name).toBe('usuarioauth');
    expect(response.body.user.email).toBe('usuarioauth@email.com');
    expect(response.body.user).not.toHaveProperty('password');
  });

  it('[CT-UNI-07] – Deve rejeitar autenticação com senha inválida', async () => {
    const mockUser = {
      id: 1,
      name: 'usuarioauth',
      email: 'usuarioauth@email.com',
      password: 'hashed_password',
      loginAttempts: 0,
      lockUntil: null,
      update: jest.fn().mockResolvedValue(true),
    };

    User.findOne.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(false);

    const response = await request(app)
      .post('/api/login')
      .send({
        email: 'usuarioauth@email.com',
        password: 'wrong-pass-123',
      });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('Tentativas restantes: 2');
  });

  it('[CT-UNI-09] - deve rejeitar com 429', async () => {
    const futureDate = new Date(Date.now() + 10 * 60 * 1000); // +10 minutos
    const mockUser = {
      id: 1,
      name: 'usuarioauth',
      email: 'usuarioauth@email.com',
      password: 'hashed_password',
      loginAttempts: 3,
      lockUntil: futureDate,
      update: jest.fn(),
    };

    User.findOne.mockResolvedValue(mockUser);

    const res = await request(app)
      .post('/api/login')
      .send({ email: 'usuarioauth@email.com', password: 'hashed_password' });

    expect(res.status).toBe(429);
    expect(res.body.error).toContain('Conta temporariamente bloqueada');
    expect(bcrypt.compare).not.toHaveBeenCalled(); // não deve nem checar a senha
    expect(mockUser.update).not.toHaveBeenCalled();
  });
});
