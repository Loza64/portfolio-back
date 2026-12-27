import { schemas } from 'src/interfaces/http/docs/openapi.schemas';
import { parameters, paths } from 'src/interfaces/http/docs/openapi.paths';

const description = `
API del portafolio de Roberto Loza.

**Acceso.** Leer el contenido y enviar mensajes de contacto es público. Lo demás exige la cabecera \`X-API-Key\`.

**Idiomas.** Los textos traducibles van siempre en los dos idiomas: \`{ "es": "...", "en": "..." }\`.

**Fechas.** \`from\` y \`to\` usan \`YYYY-MM-DD\`. Un \`to\` en \`null\` significa "actual".

**Imágenes.** Se suben primero con \`POST /api/uploads\` y luego se referencian por \`id\`.

**Listados.** Todos responden \`{ data, pagination }\`.

**Errores.** Todos responden \`{ status, message }\`, y \`message\` varía según el caso: un texto, una lista de textos o un
objeto con los errores de cada campo, como \`{ "title.en": "Es obligatorio." }\`.
`.trim();

export const openApiDocument = {
  openapi: '3.1.0',
  info: { title: 'Portfolio API', version: '1.0.0', description },
  servers: [{ url: '/', description: 'Este servidor' }],
  tags: [
    { name: 'Experiencia', description: 'Puestos de trabajo y docencia. Una experiencia puede tener varios proyectos.' },
    { name: 'Proyectos', description: 'Proyectos del portafolio, cada uno conectado a una experiencia como máximo.' },
    { name: 'Servicios', description: 'Lo que se ofrece a los clientes.' },
    { name: 'Categorías', description: 'Grupos de las habilidades técnicas, con su nombre y su orden.' },
    { name: 'Habilidades técnicas', description: 'Tecnologías, con su logotipo y una categoría.' },
    { name: 'Habilidades profesionales', description: 'Habilidades blandas.' },
    { name: 'Imágenes', description: 'Subida y administración. Todo exige la clave.' },
    { name: 'Contacto', description: 'Formulario de contacto del sitio.' },
    { name: 'Sistema', description: 'Estado del servidor.' },
  ],
  paths,
  components: {
    securitySchemes: {
      ApiKey: { type: 'apiKey', in: 'header', name: 'X-API-Key', description: 'Valor de `ADMIN_API_KEY`.' },
    },
    parameters,
    schemas,
  },
};
