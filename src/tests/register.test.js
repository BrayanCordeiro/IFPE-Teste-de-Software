const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../config/db');
const User = require('../models/User');

describe('Testes de regressão para entidade usuário e cadastro (/api/register)', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterEach(async () => {
    await User.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('[CT-REG-01] – Deve cadastrar um usuário com dados válidos', async () => {
    const response = await request(app)
      .post('/api/register')
      .send({
        name: 'usuario',
        email: 'usuario@email.com',
        password: 'Senha123',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Usuário cadastrado com sucesso');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user.name).toBe('usuario');
    expect(response.body.user.email).toBe('usuario@email.com');
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('hashedPassword');
  });

  it('[CT-REG-02] – Deve rejeitar o cadastro de usuário com dados nulos ou ausentes', async () => {
    const response = await request(app)
      .post('/api/register')
      .send({
        name: null,
        email: null,
        password: null,
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Todos os campos são obrigatórios');
  });

  it('[CT-REG-03] – Deve rejeitar cadastro com e-mail já existente', async () => {
    await User.create({
      name: 'Primeiro Usuario',
      email: 'duplicado@email.com',
      password: 'hashedpassword123',
    });

    const response = await request(app)
      .post('/api/register')
      .send({
        name: 'Segundo Usuario',
        email: 'duplicado@email.com',
        password: 'Senha123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('E-mail já cadastrado');
  });

  it('[PE-USR-05] – Deve rejeitar cadastro com nome menor do que o permitido', async () => {

    const response = await request(app)
      .post('/api/register')
      .send({
        name: 'A',
        email: 'A@email.com',
        password: 'Senha123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Erro ao cadastrar usuario');
    expect(response.body.details).toBe('Validation error: O nome do usuario deve ter entre 2 e 100 caracteres');
  });

  it('[PE-USR-05] – Deve rejeitar cadastro com nome maior do que o permitido', async () => {

    const response = await request(app)
      .post('/api/register')
      .send({
        name: 'nome'.repeat(26),
        email: 'nomegrandedemais@email.com',
        password: 'Senha123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Erro ao cadastrar usuario');
    expect(response.body.details).toBe('Validation error: O nome do usuario deve ter entre 2 e 100 caracteres');
  });

  it('[PE-USR-06] – Deve rejeitar cadastro com email fora do padrao', async () => {

    const response = await request(app)
      .post('/api/register')
      .send({
        name: 'usuariosememailcorreto',
        email: 'emailcomformatoinvalido',
        password: 'Senha123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Erro ao cadastrar usuario');
    expect(response.body.details).toBe('Validation error: O e-mail não está no formato correto');
  });
});
