import 'reflect-metadata';
import { Router } from 'express';
import request from 'supertest';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { createApp } from 'src/app';
import { buildContainer } from 'src/composition-root';
import { env } from 'src/shared/config/env';
import { buildApiRouter } from 'src/interfaces/http/routes';
import { openApiDocument } from 'src/interfaces/http/docs/openapi.document';
import { CreateAboutDto } from 'src/modules/about/application/dto/create-about.dto';
import { UpdateAboutDto } from 'src/modules/about/application/dto/update-about.dto';
import { CreateMessageDto } from 'src/modules/messages/application/dto/create-message.dto';
import { CreateProjectDto } from 'src/modules/projects/application/dto/create-project.dto';
import { UpdateProjectDto } from 'src/modules/projects/application/dto/update-project.dto';
import { CreateCategoryDto } from 'src/modules/categories/application/dto/create-category.dto';
import { UpdateCategoryDto } from 'src/modules/categories/application/dto/update-category.dto';
import { CreateServiceDto } from 'src/modules/services/application/dto/create-service.dto';
import { UpdateServiceDto } from 'src/modules/services/application/dto/update-service.dto';
import { CreateProfessionalSkillDto } from 'src/modules/skills-professional/application/dto/create-professional-skill.dto';
import { UpdateProfessionalSkillDto } from 'src/modules/skills-professional/application/dto/update-professional-skill.dto';
import { CreateTechnicalSkillDto } from 'src/modules/skills-technical/application/dto/create-technical-skill.dto';
import { UpdateTechnicalSkillDto } from 'src/modules/skills-technical/application/dto/update-technical-skill.dto';

interface Operation {
  requestBody?: { content: Record<string, { schema: { $ref: string }; examples?: Record<string, { value: object }> }> };
}
type PathItem = Record<string, Operation>;

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

const operations = Object.entries(openApiDocument.paths as Record<string, PathItem>).flatMap(([path, item]) =>
  Object.entries(item)
    .filter(([method]) => METHODS.includes(method))
    .map(([method, operation]) => ({ name: `${method.toUpperCase()} ${path}`, operation })),
);

interface Layer {
  route?: { path: string; methods: Record<string, boolean> };
  handle: { stack?: Layer[] };
}

const realRoutes = (): string[] => {
  const mounted = new Map<unknown, string>();
  const spy = jest.spyOn(Router.prototype as unknown as { use: (...args: unknown[]) => unknown }, 'use');
  const root = buildApiRouter(buildContainer());
  for (const [path, router] of spy.mock.calls) if (typeof path === 'string') mounted.set(router, path);
  spy.mockRestore();

  const walk = (stack: Layer[], base: string): string[] =>
    stack.flatMap(({ route, handle }) => {
      if (route) {
        const path = `${base}${route.path}`.replace(/\/$/, '').replace(/:(\w+)/g, '{$1}');
        return Object.keys(route.methods).map((method) => `${method.toUpperCase()} ${path}`);
      }
      return handle.stack ? walk(handle.stack, base + mounted.get(handle)) : [];
    });
  return walk((root as unknown as { stack: Layer[] }).stack, '/api');
};

const DTOS: Record<string, ClassConstructor<object>> = {
  CreateAbout: CreateAboutDto,
  UpdateAbout: UpdateAboutDto,
  CreateMessage: CreateMessageDto,
  CreateProject: CreateProjectDto,
  UpdateProject: UpdateProjectDto,
  CreateCategory: CreateCategoryDto,
  UpdateCategory: UpdateCategoryDto,
  CreateService: CreateServiceDto,
  UpdateService: UpdateServiceDto,
  CreateProfessionalSkill: CreateProfessionalSkillDto,
  UpdateProfessionalSkill: UpdateProfessionalSkillDto,
  CreateTechnicalSkill: CreateTechnicalSkillDto,
  UpdateTechnicalSkill: UpdateTechnicalSkillDto,
};

const requestExamples = operations.flatMap(({ name, operation }) => {
  const json = operation.requestBody?.content['application/json'];
  if (!json) return [];
  const schema = json.schema.$ref.split('/').pop() as string;
  return Object.entries(json.examples ?? {}).map(([key, { value }]) => ({ name: `${name} (${key})`, schema, value }));
});

describe('documentacion de la API', () => {
  it('documenta exactamente las rutas que existen', () => {
    expect(operations.map(({ name }) => name).sort()).toEqual(realRoutes().sort());
  });

  it.each(requestExamples)('el ejemplo de $name pasa la validacion real', async ({ schema, value }) => {
    const errors = await validate(plainToInstance(DTOS[schema], value), { whitelist: true, forbidNonWhitelisted: true });
    expect(errors).toEqual([]);
  });

  describe('visibilidad', () => {
    const original = env.NODE_ENV;
    const appIn = (mode: string) => {
      env.NODE_ENV = mode;
      return createApp();
    };
    afterEach(() => {
      env.NODE_ENV = original;
    });

    it('en desarrollo muestra Scalar y el documento', async () => {
      const app = appIn('development');
      const page = await request(app).get('/api/docs');
      expect(page.status).toBe(200);
      expect(page.text).toContain('data-url="/api/docs/openapi.json"');
      expect(page.headers['content-security-policy']).toContain("connect-src 'self'");
      expect(page.headers['content-security-policy']).not.toContain('upgrade-insecure-requests');
      expect((await request(app).get('/api/docs/openapi.json')).body.openapi).toBe('3.1.0');
    });

    it.each(['/api/docs', '/api/docs/openapi.json'])('en produccion %s no existe', async (path) => {
      const res = await request(appIn('production')).get(path);
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ status: 404, message: 'El recurso solicitado no existe.' });
    });
  });
});
