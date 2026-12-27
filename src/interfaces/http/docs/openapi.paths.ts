import * as examples from 'src/interfaces/http/docs/openapi.examples';
import { ref } from 'src/interfaces/http/docs/openapi.schemas';

type Json = Record<string, unknown>;
type Examples = Record<string, { summary: string; value: unknown }>;

const ADMIN = { security: [{ ApiKey: [] }] };

const example = (summary: string, value: unknown) => ({ summary, value });

const ok = (description: string, schema: Json, value: unknown): Json => ({
  description,
  content: { 'application/json': { schema, example: value } },
});

const body = (schema: string, values: Examples): Json => ({
  required: true,
  content: { 'application/json': { schema: ref(schema), examples: values } },
});

const pagination = [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/PageSize' }];

const idParameter = (value: string): Json => ({
  name: 'id',
  in: 'path',
  required: true,
  description: 'Id del registro.',
  schema: { type: 'string', pattern: '^[0-9a-f]{24}$' },
  example: value,
});

interface Resource {
  tag: string;
  schema: string;
  one: string;
  many: string;
  id: string;
  item: unknown;
  create: Examples;
  update: Examples;
  updated: unknown;
  filters?: Json[];
  notes?: { list?: string; create?: string; update?: string; remove?: string };
}

const crud = (path: string, r: Resource): Json => ({
  [path]: {
    get: {
      tags: [r.tag],
      operationId: `list${r.schema}`,
      summary: `Listar ${r.many}`,
      description: r.notes?.list ?? 'Público. Paginado, de más nuevo a más antiguo.',
      parameters: [...(r.filters ?? []), ...pagination],
      responses: { 200: ok('Página de resultados.', ref(`${r.schema}Page`), examples.pageOf(r.item)) },
    },
    post: {
      tags: [r.tag],
      operationId: `create${r.schema}`,
      summary: `Crear ${r.one}`,
      ...(r.notes?.create && { description: r.notes.create }),
      ...ADMIN,
      requestBody: body(`Create${r.schema}`, r.create),
      responses: { 201: ok('Creado.', ref(r.schema), r.item) },
    },
  },
  [`${path}/{id}`]: {
    parameters: [idParameter(r.id)],
    get: {
      tags: [r.tag],
      operationId: `get${r.schema}`,
      summary: `Ver ${r.one}`,
      description: 'Público.',
      responses: { 200: ok('Encontrado.', ref(r.schema), r.item) },
    },
    patch: {
      tags: [r.tag],
      operationId: `update${r.schema}`,
      summary: `Editar ${r.one}`,
      description: ['Envía solo los campos que cambian; los demás se conservan.', r.notes?.update].filter(Boolean).join(' '),
      ...ADMIN,
      requestBody: body(`Update${r.schema}`, r.update),
      responses: { 200: ok('Registro completo, ya actualizado.', ref(r.schema), r.updated) },
    },
    delete: {
      tags: [r.tag],
      operationId: `delete${r.schema}`,
      summary: `Eliminar ${r.one}`,
      description: ['No se puede deshacer.', r.notes?.remove].filter(Boolean).join(' '),
      ...ADMIN,
      responses: { 204: { description: 'Eliminado. Sin contenido.' } },
    },
  },
});

const IMAGE_CLEANUP = 'Si nada más usa su imagen, se elimina sola pasados 30 minutos.';
const IMAGE_FIRST = 'Primero sube la imagen con `POST /api/uploads` y envía aquí su `id`.';

const multipart = (schema: string, value: unknown): Json => ({
  required: true,
  content: { 'multipart/form-data': { schema: ref(schema), example: value } },
});

export const paths: Json = {
  ...crud('/api/about', {
    tag: 'Experiencia',
    schema: 'About',
    one: 'una experiencia',
    many: 'la experiencia',
    id: examples.IDS.about,
    item: examples.about,
    create: {
      terminada: example('Con fecha de fin', examples.aboutInput),
      actual: example('Trabajo actual (to: null)', examples.currentAboutInput),
    },
    update: {
      cerrar: example('Cerrar una experiencia', { to: '2025-11-30' }),
      reabrir: example('Volver a dejarla como actual', { to: null }),
      textos: example('Cambiar el título y el icono', {
        title: { es: 'Full Stack Developer · BetaCode', en: 'Full Stack Developer · BetaCode' },
        icon: 'code',
      }),
    },
    updated: { ...examples.about, to: '2025-11-30' },
    notes: { list: 'Público. Paginado, por fecha de inicio (`from`), de la más reciente a la más antigua.' },
  }),
  ...crud('/api/projects', {
    tag: 'Proyectos',
    schema: 'Project',
    one: 'un proyecto',
    many: 'los proyectos',
    id: examples.IDS.project,
    item: examples.project,
    create: { proyecto: example('Proyecto con demo', examples.projectInput) },
    update: {
      enlace: example('Agregar el repositorio', { links: { github: 'https://github.com/Loza64/portfolio-back' } }),
      imagen: example('Cambiar la imagen', { image: { id: examples.IDS.upload } }),
      experiencia: example('Conectarlo a una experiencia', { experience: { id: examples.IDS.about } }),
      sinExperiencia: example('Quitarle la experiencia', { experience: null }),
    },
    updated: {
      ...examples.project,
      links: { ...examples.project.links, github: 'https://github.com/Loza64/portfolio-back' },
    },
    notes: { create: `${IMAGE_FIRST} Con \`experience\` lo conectas a una experiencia (opcional).`, update: 'En `links`, enviar solo `github` no borra `app`.', remove: IMAGE_CLEANUP },
  }),
  ...crud('/api/services', {
    tag: 'Servicios',
    schema: 'Service',
    one: 'un servicio',
    many: 'los servicios',
    id: examples.IDS.service,
    item: examples.service,
    create: { servicio: example('Servicio', examples.serviceInput) },
    update: { icono: example('Cambiar el icono', { icon: 'code-xml' }) },
    updated: { ...examples.service, icon: 'code-xml' },
    notes: { create: 'El sitio los muestra por orden de creación: el nuevo sale al final.' },
  }),
  ...crud('/api/categories', {
    tag: 'Categorías',
    schema: 'Category',
    one: 'una categoría',
    many: 'las categorías',
    id: examples.IDS.category,
    item: examples.category,
    create: { categoria: example('Categoría', examples.categoryInput) },
    update: { orden: example('Cambiar la posición', { order: 1 }) },
    updated: { ...examples.category, order: 1 },
    notes: { list: 'Público. Paginado, según `order`.', remove: 'No se puede si tiene habilidades.' },
  }),
  ...crud('/api/skills/technical', {
    tag: 'Habilidades técnicas',
    schema: 'TechnicalSkill',
    one: 'una habilidad técnica',
    many: 'las habilidades técnicas',
    id: examples.IDS.technicalSkill,
    item: examples.technicalSkill,
    create: { habilidad: example('Tecnología', examples.technicalSkillInput) },
    update: {
      logotipo: example('Cambiar el logotipo', { image: { id: examples.IDS.upload } }),
      categoria: example('Moverla de categoría', { category: { id: examples.IDS.category } }),
    },
    updated: examples.technicalSkill,
    filters: [
      {
        name: 'category',
        in: 'query',
        description: 'Id de una categoría, para listar solo sus habilidades. Si se omite, las devuelve **todas**.',
        schema: { type: 'string', pattern: '^[0-9a-f]{24}$' },
        examples: {
          todas: example('Todas', ''),
          categoria: example('Una categoría', examples.IDS.category),
        },
        allowEmptyValue: true,
      },
    ],
    notes: { create: IMAGE_FIRST, remove: IMAGE_CLEANUP },
  }),
  ...crud('/api/skills/professional', {
    tag: 'Habilidades profesionales',
    schema: 'ProfessionalSkill',
    one: 'una habilidad profesional',
    many: 'las habilidades profesionales',
    id: examples.IDS.professionalSkill,
    item: examples.professionalSkill,
    create: { habilidad: example('Habilidad', examples.professionalSkillInput) },
    update: { icono: example('Cambiar el icono', { icon: 'handshake' }) },
    updated: { ...examples.professionalSkill, icon: 'handshake' },
  }),

  '/api/uploads': {
    get: {
      tags: ['Imágenes'],
      operationId: 'listUpload',
      summary: 'Listar las imágenes',
      description: 'Paginado, de más nueva a más antigua.',
      ...ADMIN,
      parameters: pagination,
      responses: { 200: ok('Página de resultados.', ref('UploadPage'), examples.pageOf(examples.upload)) },
    },
    post: {
      tags: ['Imágenes'],
      operationId: 'createUpload',
      summary: 'Subir una imagen',
      description:
        'Usa el `id` que devuelve para crear un proyecto o una habilidad técnica. Una imagen que nada usa se elimina sola pasados 30 minutos. Máximo 20 subidas por minuto.',
      ...ADMIN,
      requestBody: multipart('UploadImage', { file: 'captura.png', tags: 'proyectos,portada' }),
      responses: {
        201: {
          ...ok('Subida.', ref('Upload'), examples.upload),
          headers: {
            Location: {
              description: 'Dirección del registro.',
              schema: { type: 'string' },
              example: `/api/uploads/${examples.IDS.upload}`,
            },
          },
        },
      },
    },
  },
  '/api/uploads/many': {
    post: {
      tags: ['Imágenes'],
      operationId: 'createManyUpload',
      summary: 'Subir varias imágenes',
      description:
        'De 1 a 10 por solicitud. Si una falla, no queda ninguna. Responde un arreglo, sin paginación. Máximo 20 subidas por minuto.',
      ...ADMIN,
      requestBody: multipart('UploadImages', { files: ['captura.png'], tags: 'proyectos,portada' }),
      responses: { 201: ok('Subidas.', { type: 'array', items: ref('Upload') }, [examples.upload]) },
    },
  },
  '/api/uploads/{id}': {
    parameters: [idParameter(examples.IDS.upload)],
    get: {
      tags: ['Imágenes'],
      operationId: 'getUpload',
      summary: 'Ver una imagen',
      ...ADMIN,
      responses: { 200: ok('Encontrada.', ref('Upload'), examples.upload) },
    },
    delete: {
      tags: ['Imágenes'],
      operationId: 'deleteUpload',
      summary: 'Eliminar una imagen',
      description: 'La borra también de Cloudinary. No se puede deshacer. Responde la imagen eliminada.',
      ...ADMIN,
      responses: { 200: ok('Eliminada.', ref('Upload'), examples.upload) },
    },
  },

  '/api/messages': {
    post: {
      tags: ['Contacto'],
      operationId: 'createMessage',
      summary: 'Enviar un mensaje de contacto',
      description:
        'Público. Guarda el mensaje y envía dos correos: el aviso y una confirmación a quien escribió, en su idioma. Si un correo falla, el mensaje queda guardado igual. Máximo 10 por minuto.',
      requestBody: body('CreateMessage', { mensaje: example('Mensaje', examples.messageInput) }),
      responses: { 201: ok('Recibido.', ref('Message'), examples.message) },
    },
  },

  '/api/health/hello': {
    get: {
      tags: ['Sistema'],
      operationId: 'hello',
      summary: 'Comprobar que la API responde',
      description: 'Público.',
      responses: {
        200: ok(
          'Funciona.',
          { type: 'object', required: ['message'], properties: { message: { type: 'string' } } },
          { message: 'hello server' },
        ),
      },
    },
  },
  '/api/health/circuit-breakers': {
    get: {
      tags: ['Sistema'],
      operationId: 'circuitBreakers',
      summary: 'Estado de la conexión con Cloudinary',
      ...ADMIN,
      responses: {
        200: ok(
          'Estado de cada operación protegida.',
          { type: 'object', required: ['data'], properties: { data: { type: 'array', items: ref('CircuitBreaker') } } },
          { data: [examples.circuitBreaker] },
        ),
      },
    },
  },
  '/api/notifications/notify': {
    get: {
      tags: ['Sistema'],
      operationId: 'notify',
      summary: 'Enviar una notificación de prueba',
      description: 'Emite un mensaje por Socket.IO a todos los clientes conectados.',
      ...ADMIN,
      responses: {
        200: ok(
          'Enviada.',
          {
            type: 'object',
            required: ['status', 'message'],
            properties: { status: { type: 'integer' }, message: { type: 'string' } },
          },
          { status: 200, message: 'Notificación enviada' },
        ),
      },
    },
  },
};

export const parameters: Json = {
  Page: {
    name: 'page',
    in: 'query',
    description: 'Página. Un valor inválido cuenta como 1.',
    schema: { type: 'integer', minimum: 1, default: 1 },
    example: 1,
  },
  PageSize: {
    name: 'pageSize',
    in: 'query',
    description: 'Registros por página, 200 como máximo.',
    schema: { type: 'integer', minimum: 1, maximum: 200, default: 30 },
    example: 30,
  },
};
