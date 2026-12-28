import { MAX_FILE_SIZE_MB, MAX_FILES_PER_REQUEST } from 'src/modules/uploads/domain/upload.rules';

type Schema = Record<string, unknown>;

export const ref = (name: string): Schema => ({ $ref: `#/components/schemas/${name}` });

const nullable = (type: string, description: string, extra: Schema = {}): Schema => ({
  type: [type, 'null'],
  description,
  ...extra,
});

const id: Schema = {
  type: 'string',
  pattern: '^[0-9a-f]{24}$',
  description: 'Identificador del registro.',
  examples: ['6b30a1f4c9d27e5588b0c341'],
};

const createdAt: Schema = {
  type: 'string',
  format: 'date-time',
  description: 'Fecha de creación, en UTC. Los listados se ordenan por este campo, de más nuevo a más antiguo.',
};

const localized = (description: string, minLength: number, maxLength: number): Schema => {
  const text = (language: string): Schema => ({
    type: 'string',
    minLength,
    maxLength,
    description: `Texto en ${language}. Entre ${minLength} y ${maxLength} caracteres.`,
  });
  return {
    type: 'object',
    description: `${description} Hay que enviar los dos idiomas.`,
    required: ['es', 'en'],
    additionalProperties: false,
    properties: { es: text('español'), en: text('inglés') },
  };
};

const from: Schema = {
  type: 'string',
  format: 'date',
  description: 'Fecha de inicio, `YYYY-MM-DD`.',
  examples: ['2026-01-01'],
};

const to = nullable(
  'string',
  'Fecha de fin, `YYYY-MM-DD`. `null`, vacío o ausente significa que es **actual**. No puede ser anterior a `from`.',
  { format: 'date', examples: ['2026-05-31'] },
);

const lucideIcon: Schema = {
  type: 'string',
  minLength: 1,
  maxLength: 50,
  pattern: '^[a-z0-9]+(-[a-z0-9]+)*$',
  description: 'Nombre de un icono de [Lucide](https://lucide.dev/icons).',
  examples: ['building-2'],
};

const icon: Schema = {
  type: 'string',
  minLength: 1,
  maxLength: 50,
  description: 'Nombre de un icono de [Lucide](https://lucide.dev/icons).',
  examples: ['rocket'],
};

const image: Schema = { ...ref('ImageRef') };

const experience: Schema = {
  description: 'Experiencia en la que se hizo. Una sola por proyecto; `null` si es personal.',
  oneOf: [ref('ExperienceRef'), { type: 'null' }],
};

const uploadedImage: Schema = {
  description: 'Imagen asociada, o `null` si no tiene.',
  oneOf: [ref('Upload'), { type: 'null' }],
};

const link = (description: string): Schema => nullable('string', `${description} \`null\` si no hay.`, { format: 'uri' });

const aboutFields = {
  title: localized('Puesto y empresa.', 5, 120),
  description: localized('Qué hiciste.', 10, 1000),
  icon: { ...lucideIcon, default: 'briefcase-business' },
  from,
  to,
};

const projectFields = {
  title: { type: 'string', minLength: 2, maxLength: 100, description: 'Nombre del proyecto. No se puede repetir.' },
  description: localized('Qué hace el proyecto.', 10, 1000),
  links: ref('ProjectLinks'),
  from,
  to,
};

const technologies: Schema = {
  type: 'array',
  maxItems: 20,
  uniqueItems: true,
  description: 'Habilidades técnicas usadas, en el orden en que se muestran.',
  items: ref('TechnologyRef'),
};

const technicalSkillFields = {
  name: { type: 'string', minLength: 1, maxLength: 50, description: 'Nombre de la tecnología. No se puede repetir.' },
  percentage: nullable('integer', 'Nivel de dominio, de 0 a 100. Opcional; el sitio no lo muestra.', {
    minimum: 0,
    maximum: 100,
  }),
};

const namedFields = (description: string) => ({ name: localized(description, 1, 60), icon });

const serviceFields = {
  ...namedFields('Nombre del servicio.'),
  description: localized('Qué gana el cliente, en una frase.', 10, 160),
};

const categoryFields = {
  ...namedFields('Nombre de la categoría.'),
  order: { type: 'integer', minimum: 0, description: 'Posición en el sitio, de menor a mayor.' },
};

const entity = (description: string, fields: Schema, extra: Schema = {}): Schema => {
  const properties = { id, ...fields, ...extra, createdAt };
  return { type: 'object', description, required: Object.keys(properties), properties };
};

const input = (properties: Schema, required: string[]): Schema => ({
  type: 'object',
  additionalProperties: false,
  ...(required.length > 0 && { required }),
  properties,
});

const page = (item: string): Schema => ({
  type: 'object',
  required: ['data', 'pagination'],
  properties: { data: { type: 'array', items: ref(item) }, pagination: ref('Pagination') },
});

const count = (description: string): Schema => ({ type: 'integer', minimum: 0, description });

const fileField: Schema = {
  type: 'string',
  format: 'binary',
  description: `Imagen JPG, PNG, WebP, GIF, AVIF o SVG de hasta ${MAX_FILE_SIZE_MB} MB.`,
};

const tagsField: Schema = {
  type: 'string',
  description: 'Etiquetas separadas por comas. Si se omite, `general`.',
  examples: ['proyectos,portada'],
};

export const schemas: Record<string, Schema> = {
  About: entity('Experiencia laboral, académica o personal.', aboutFields),
  CreateAbout: input(aboutFields, ['title', 'description', 'from']),
  UpdateAbout: input({ ...aboutFields, icon: lucideIcon }, []),
  AboutPage: page('About'),

  Project: entity('Proyecto del portafolio.', projectFields, {
    image: uploadedImage,
    experience: {
      description: 'Experiencia en la que se hizo, o `null`.',
      oneOf: [ref('ProjectExperience'), { type: 'null' }],
    },
    technologies: {
      type: 'array',
      description: 'Habilidades técnicas usadas.',
      items: ref('ProjectTechnology'),
    },
  }),
  CreateProject: input({ ...projectFields, image, experience, technologies }, ['title', 'description', 'links', 'from', 'image']),
  UpdateProject: input({ ...projectFields, image, experience, technologies }, []),
  ProjectPage: page('Project'),
  ProjectLinks: {
    type: 'object',
    description: 'Enlaces del proyecto. Al editar, los que no envíes se conservan.',
    additionalProperties: false,
    properties: { github: link('Repositorio.'), app: link('Demo o sitio en producción.') },
  },

  Service: entity('Servicio que se ofrece.', {
    ...serviceFields,
    description: { description: '`null` si el servicio aún no tiene.', oneOf: [serviceFields.description, { type: 'null' }] },
  }),
  CreateService: input(serviceFields, ['name', 'description', 'icon']),
  UpdateService: input(serviceFields, []),
  ServicePage: page('Service'),

  Category: entity('Categoría de las habilidades técnicas.', categoryFields),
  CreateCategory: input(categoryFields, ['name', 'icon', 'order']),
  UpdateCategory: input(categoryFields, []),
  CategoryPage: page('Category'),
  CategoryRef: {
    type: 'object',
    description: 'Referencia a una categoría creada con `POST /api/categories`.',
    required: ['id'],
    additionalProperties: false,
    properties: { id: { ...id, description: 'Id que devolvió `POST /api/categories`.' } },
  },

  TechnicalSkill: entity('Tecnología que se domina.', technicalSkillFields, {
    image: uploadedImage,
    category: { description: 'Su categoría. `null` solo en registros antiguos.', oneOf: [ref('Category'), { type: 'null' }] },
  }),
  CreateTechnicalSkill: input({ ...technicalSkillFields, image, category: ref('CategoryRef') }, ['name', 'image', 'category']),
  UpdateTechnicalSkill: input({ ...technicalSkillFields, image, category: ref('CategoryRef') }, []),
  TechnicalSkillPage: page('TechnicalSkill'),

  ProfessionalSkill: entity('Habilidad profesional.', namedFields('Nombre de la habilidad.')),
  CreateProfessionalSkill: input(namedFields('Nombre de la habilidad.'), ['name', 'icon']),
  UpdateProfessionalSkill: input(namedFields('Nombre de la habilidad.'), []),
  ProfessionalSkillPage: page('ProfessionalSkill'),

  ExperienceRef: {
    type: 'object',
    description: 'Referencia a una experiencia creada con `POST /api/about`.',
    required: ['id'],
    additionalProperties: false,
    properties: { id: { ...id, description: 'Id que devolvió `POST /api/about`.' } },
  },
  TechnologyRef: {
    type: 'object',
    description: 'Referencia a una habilidad creada con `POST /api/skills/technical`.',
    required: ['id'],
    additionalProperties: false,
    properties: { id: { ...id, description: 'Id que devolvió `POST /api/skills/technical`.' } },
  },
  ProjectTechnology: {
    type: 'object',
    required: ['id', 'name', 'image'],
    properties: { id, name: { type: 'string' }, image: uploadedImage },
  },
  ProjectExperience: {
    type: 'object',
    required: ['id', 'title'],
    properties: { id, title: localized('Puesto y empresa.', 5, 120) },
  },

  ImageRef: {
    type: 'object',
    description: 'Referencia a una imagen ya subida con `POST /api/uploads`.',
    required: ['id'],
    additionalProperties: false,
    properties: { id: { ...id, description: 'Id que devolvió `POST /api/uploads`.' } },
  },
  Upload: {
    type: 'object',
    description:
      'Imagen guardada en Cloudinary. Muestra `placeholderUrl` o `blurhash` mientras carga `secureUrl`. En las imágenes antiguas sin registro propio, `id` y los datos técnicos son `null`.',
    required: [
      'id', 'url', 'secureUrl', 'resourceType', 'format', 'originalFilename', 'width', 'height', 'bytes', 'tags',
      'eager', 'createdAt', 'blurhash', 'placeholderUrl',
    ],
    properties: {
      id: { ...id, type: ['string', 'null'] },
      url: { type: 'string', format: 'uri', description: 'Dirección http.' },
      secureUrl: { type: 'string', format: 'uri', description: 'Dirección https. Es la que conviene mostrar.' },
      resourceType: { type: 'string', const: 'image', description: 'Siempre `image`.' },
      format: nullable('string', 'Formato del archivo.'),
      originalFilename: nullable('string', 'Nombre con el que se subió.'),
      width: nullable('integer', 'Ancho en píxeles.'),
      height: nullable('integer', 'Alto en píxeles.'),
      bytes: nullable('integer', 'Peso en bytes.'),
      tags: nullable('array', 'Etiquetas.', { items: { type: 'string' } }),
      eager: nullable('array', 'Versiones ya recortadas (400 × 400).', { items: ref('EagerVariant') }),
      createdAt,
      blurhash: nullable('string', 'Versión borrosa codificada como [blurhash](https://blurha.sh).'),
      placeholderUrl: nullable('string', 'Versión diminuta y borrosa de la imagen.', { format: 'uri' }),
    },
  },
  EagerVariant: {
    type: 'object',
    required: ['url', 'secureUrl', 'width', 'height'],
    properties: {
      url: { type: 'string', format: 'uri' },
      secureUrl: { type: 'string', format: 'uri' },
      width: { type: 'integer' },
      height: { type: 'integer' },
    },
  },
  UploadPage: page('Upload'),
  UploadImage: { type: 'object', required: ['file'], properties: { file: fileField, tags: tagsField } },
  UploadImages: {
    type: 'object',
    required: ['files'],
    properties: {
      files: {
        type: 'array',
        minItems: 1,
        maxItems: MAX_FILES_PER_REQUEST,
        items: fileField,
        description: `De 1 a ${MAX_FILES_PER_REQUEST} imágenes. Repite el campo \`files\` por cada una.`,
      },
      tags: tagsField,
    },
  },

  Message: entity('Mensaje recibido desde el formulario de contacto.', {
    firstName: { type: 'string' },
    lastName: { type: 'string' },
    phone: { type: 'string' },
    email: { type: 'string', format: 'email' },
    message: { type: 'string' },
    language: { type: 'string', enum: ['es', 'en'], description: 'Idioma de la persona.' },
  }),
  CreateMessage: input(
    {
      firstName: { type: 'string', minLength: 2, maxLength: 100, description: 'Nombre. Solo letras y espacios.' },
      lastName: { type: 'string', minLength: 2, maxLength: 100, description: 'Apellido. Solo letras y espacios.' },
      phone: {
        type: 'string',
        minLength: 4,
        maxLength: 25,
        pattern: '^\\+?[1-9][\\d ()-]+$',
        description: 'Teléfono. Admite `+`, dígitos, espacios, paréntesis y guiones.',
      },
      email: { type: 'string', format: 'email', maxLength: 100, description: 'Correo al que responder.' },
      message: { type: 'string', minLength: 20, maxLength: 500, description: 'Entre 20 y 500 caracteres.' },
      language: { type: 'string', enum: ['es', 'en'], default: 'es', description: 'Idioma en que se envía la confirmación.' },
    },
    ['firstName', 'lastName', 'phone', 'email', 'message'],
  ),

  Pagination: {
    type: 'object',
    required: ['total', 'page', 'pageSize', 'nextCursor', 'pageCount'],
    properties: {
      total: count('Total de registros.'),
      page: count('Página actual.'),
      pageSize: count('Registros por página.'),
      nextCursor: { type: 'string', description: 'Id del último registro de esta página. Se envía como `nextCursor` para traer la siguiente. Vacío si es la última.' },
      pageCount: count('Total de páginas.'),
    },
  },
  CircuitBreaker: {
    type: 'object',
    required: ['name', 'state', 'enabled', 'stats'],
    properties: {
      name: { type: 'string', description: 'Operación protegida.' },
      state: {
        type: 'string',
        enum: ['closed', 'halfOpen', 'open'],
        description: '`closed`: funciona. `open`: llamadas cortadas por fallos. `halfOpen`: probando si se recuperó.',
      },
      enabled: { type: 'boolean' },
      stats: {
        type: 'object',
        required: ['fires', 'successes', 'failures', 'rejects', 'timeouts', 'latencyMeanMs'],
        properties: {
          fires: count('Llamadas intentadas.'),
          successes: count('Llamadas correctas.'),
          failures: count('Llamadas fallidas.'),
          rejects: count('Llamadas cortadas sin intentarse.'),
          timeouts: count('Llamadas que tardaron demasiado.'),
          latencyMeanMs: { type: 'number', description: 'Latencia media en milisegundos.' },
        },
      },
    },
  },
};
