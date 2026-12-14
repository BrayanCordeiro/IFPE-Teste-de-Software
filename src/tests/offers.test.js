const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../config/db');
const Offer = require('../models/Offer');

describe('Catálogo de Ofertas (/api/offers)', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterEach(async () => {
    await Offer.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('[PE-OFFR-04] – Deve rejeitar criar uma oferta com nome maior do que o permitido', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 1TB com desempenho excepcional, ideal para gamers e profissionais que buscam o máximo em armazenamento e performance.',
        price: 399.90,
        originalPrice: 550.00,
        discount: '-27%',
        category: 'Hardware',
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Erro ao criar oferta');
    expect(response.body.details).toBe('Validation error: O nome da oferta deve ter entre 2 e 120 caracteres');
  });

  it('[PE-OFFR-06] – Deve rejeitar criar uma oferta com preço negativo', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 2TB.',
        price: -499.90,
        originalPrice: 1000.00,
        discount: '-50%',
        category: 'Hardware',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Erro ao criar oferta');
      expect(response.body.details).toBe('Validation error: O preço não pode ser negativo');
  });

  it('[PE-OFFR-08] – Deve rejeitar criar uma oferta com preço original negativo', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 2TB.',
        price: 499.90,
        originalPrice: -1000.00,
        discount: '-50%',
        category: 'Hardware',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Erro ao criar oferta');
      expect(response.body.details).toBe('Validation error: O preço original não pode ser negativo');
  });

  it('[PE-OFFR-10] – Deve rejeitar criar uma oferta operador de desconto inválido', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 2TB.',
        price: 499.90,
        originalPrice: 1000.00,
        discount: '+50%',
        category: 'Hardware',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Erro ao criar oferta');
      expect(response.body.details).toBe('Validation error: O desconto não pode conter operador positivo');
  });

  it('[PE-OFFR-11] – Deve rejeitar criar uma oferta desconto maior do que o permitido', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 2TB.',
        price: 499.90,
        originalPrice: 1000.00,
        discount: '-101%',
        category: 'Hardware',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Erro ao criar oferta');
      expect(response.body.details).toBe('Validation error: O desconto aplicado não deve ser maior do que 100%');
  });

  it('[PE-OFFR-13] – Deve rejeitar criar uma oferta categoria maior que o permitido', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 2TB.',
        price: 499.90,
        originalPrice: 1000.00,
        discount: '-50%',
        category: 'categoria inválida pois possui mais do que os 60 caracteres permitidos.',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Erro ao criar oferta');
      expect(response.body.details).toBe('Validation error: O nome da categoria deve ter entre 2 e 60 caracteres');
  });

  it('[CT-FUN-14] – Deve criar uma oferta promocional válida', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 1TB',
        price: 399.90,
        originalPrice: 550.00,
        discount: '-27%',
        category: 'Hardware',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.offer).toHaveProperty('id');
  });

  it('[CT-FUN-15] – Deve rejeitar criação de oferta sem preço original obrigatório', async () => {
    const response = await request(app)
      .post('/api/offers')
      .send({
        name: 'SSD NVMe 1TB',
        price: 399.90,
        category: 'Hardware',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error', 'Erro ao criar oferta');
  });

  it('[CT-FUN-16] – Deve listar todas as ofertas cadastradas', async () => {
    await Offer.create({
      name: 'Placa de Vídeo',
      price: 2100.00,
      originalPrice: 2500.00,
      discount: '-16%',
      category: 'Hardware',
    });

    const response = await request(app).get('/api/offers');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(1);
  });

  it('[CT-FUN-17] – Deve retornar 404 ao buscar oferta com ID inexistente', async () => {
    const response = await request(app).get('/api/offers/99999');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Oferta não encontrada');
  });

  it('[CT-FUN-18] – Deve atualizar o desconto de uma oferta existente', async () => {
    const created = await Offer.create({
      name: 'Memória RAM 16GB',
      price: 270.00,
      originalPrice: 300.00,
      discount: '-10%',
      category: 'Hardware',
    });

    const response = await request(app)
      .put(`/api/offers/${created.id}`)
      .send({ discount: '-25%' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.offer.discount).toBe('-25%');
  });

  it('[CT-FUN-19] – Deve remover uma oferta existente', async () => {
    const created = await Offer.create({
      name: 'Gabinete Gamer',
      price: 320.00,
      originalPrice: 400.00,
      discount: '-20%',
      category: 'Hardware',
    });

    const response = await request(app).delete(`/api/offers/${created.id}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Oferta removida com sucesso');
  });
});
