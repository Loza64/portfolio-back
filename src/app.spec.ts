/// <reference types="jest" />

import request from 'supertest';
import { createApp } from 'src/app';
import { env } from 'src/shared/config/env';

describe('app', () => {
  const app = createApp();
  const originalKey = env.ADMIN_API_KEY;

  beforeEach(() => {
    env.ADMIN_API_KEY = 'clave-de-prueba';
  });
  afterAll(() => {
    env.ADMIN_API_KEY = originalKey;
  });

  it('GET /api/health/hello returns 200 and greeting', async () => {
    const res = await request(app).get('/api/health/hello');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'hello server' });
  });

  const id = '64b000000000000000000001';
  const adminRoutes: ['get' | 'post' | 'patch' | 'delete', string][] = [
    ['post', '/api/uploads'],
    ['post', '/api/uploads/many'],
    ['get', '/api/uploads'],
    ['delete', `/api/uploads/${id}`],
    ['get', '/api/health/circuit-breakers'],
    ['get', '/api/notifications/notify'],
    ...['/api/about', '/api/projects', '/api/skills/technical', '/api/skills/professional', '/api/services', '/api/categories'].flatMap(
      (path): ['post' | 'patch' | 'delete', string][] => [
        ['post', path],
        ['patch', `${path}/${id}`],
        ['delete', `${path}/${id}`],
      ],
    ),
  ];

  it.each(adminRoutes)('%s %s exige la clave de administrador', async (method, path) => {
    expect((await request(app)[method](path)).status).toBe(401);
    expect((await request(app)[method](path).set('X-API-Key', 'otra')).status).toBe(401);
  });

  it('sin ADMIN_API_KEY configurada, la administracion queda deshabilitada', async () => {
    env.ADMIN_API_KEY = '';
    expect((await request(app).post('/api/projects').set('X-API-Key', '')).status).toBe(503);
  });

  it('crear un proyecto exige la referencia a una imagen', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('X-API-Key', 'clave-de-prueba')
      .send({ title: 'Demo', description: { es: 'Una descripcion valida', en: 'A valid description' }, links: {}, from: '2026-01-01', image: { id: 'x' } });
    expect(res.status).toBe(400);
    expect(res.body.message['image.id']).toContain('/api/uploads');
  });

  it('exige los dos idiomas en los textos', async () => {
    const res = await request(app)
      .post('/api/about')
      .set('X-API-Key', 'clave-de-prueba')
      .send({ title: 'Solo texto', description: { es: 'Descripcion valida' }, from: '2026-13-01' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      status: 400,
      message: {
        title: 'title debe incluir los textos es y en.',
        'description.en': 'Es obligatorio.',
        from: 'from debe ser una fecha válida.',
      },
    });
  });

  it('rechaza un archivo que no es imagen', async () => {
    const res = await request(app)
      .post('/api/uploads')
      .set('X-API-Key', 'clave-de-prueba')
      .attach('file', Buffer.from('%PDF-1.7'), { filename: 'cv.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Solo se aceptan imágenes');
  });

  it('responde 413 si la imagen supera el limite', async () => {
    const res = await request(app)
      .post('/api/uploads')
      .set('X-API-Key', 'clave-de-prueba')
      .attach('file', Buffer.alloc(11 * 1024 * 1024), { filename: 'a.png', contentType: 'image/png' });
    expect(res.status).toBe(413);
  });

  it('el filtro de categoria exige un id valido', async () => {
    const res = await request(app).get('/api/skills/technical?category=backend');
    expect(res.status).toBe(400);
    expect(res.body.message).toContain('category debe ser el id');
  });

  describe('el message de error varia segun el caso', () => {
    const admin = (path: string) => request(app).post(path).set('X-API-Key', 'clave-de-prueba');

    it('es un texto cuando falla una sola cosa', async () => {
      const missing = await request(app).post('/api/about');
      expect(missing.body).toEqual({ status: 401, message: 'Debes enviar la cabecera X-API-Key.' });
      const unknown = await request(app).get('/api/no-existe');
      expect(unknown.body).toEqual({ status: 404, message: 'El recurso solicitado no existe.' });
      const malformed = await admin('/api/about').type('json').send('{"title":');
      expect(malformed.body).toEqual({ status: 400, message: 'Solicitud inválida.' });
    });

    it('es una lista cuando fallan varias imagenes', async () => {
      const pdf = { contentType: 'application/pdf' };
      const res = await admin('/api/uploads/many')
        .attach('files', Buffer.from('%PDF'), { filename: 'a.pdf', ...pdf })
        .attach('files', Buffer.from('%PDF'), { filename: 'b.pdf', ...pdf });
      expect(res.status).toBe(400);
      expect(res.body.message).toEqual([expect.stringContaining('a.pdf'), expect.stringContaining('b.pdf')]);
    });

    it('usa body si el cuerpo no es un objeto', async () => {
      expect((await admin('/api/services').send([])).body.message).toEqual({ body: 'Valor inválido.' });
    });

    it('es un objeto con los errores de cada campo, en español', async () => {
      const res = await request(app)
        .post('/api/messages')
        .send({ firstName: 'A1', lastName: '', phone: '0', email: 'ana', message: 'corto', extra: 1 });
      expect(res.status).toBe(400);
      expect(res.body.message).toEqual({
        extra: 'Campo no permitido.',
        firstName: expect.any(String),
        lastName: 'Es obligatorio.',
        phone: expect.arrayContaining(['phone es invalido.', 'Debe tener al menos 4 caracteres.']),
        email: 'Debe ser un correo válido.',
        message: 'Debe tener al menos 20 caracteres.',
      });
    });
  });
});
