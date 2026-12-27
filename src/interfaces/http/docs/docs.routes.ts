import { Router } from 'express';
import helmet from 'helmet';
import { env } from 'src/shared/config/env';
import { openApiDocument } from 'src/interfaces/http/docs/openapi.document';

export const DOCS_PATH = '/api/docs';

export const areDocsEnabled = (): boolean => env.NODE_ENV !== 'production';

const SCALAR_URL = 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0/dist/browser/standalone.js';
const SCALAR_HASH = 'sha384-xe2T/vWpnA8/GyHv6E94/qAF/Ajwj9UzVI2Q5fRon0voFzu5RRIIc+3+XDsFp5zB';

const configuration = {
  telemetry: false,
  withDefaultFonts: false,
  hideClientButton: true,
  persistAuth: false,
  showDeveloperTools: 'never',
  orderSchemaPropertiesBy: 'preserve',
  authentication: { preferredSecurityScheme: 'ApiKey' },
  agent: { disabled: true },
  mcp: { disabled: true },
};

const escapeAttribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const page = (documentUrl: string): string => `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${openApiDocument.info.title}</title>
  </head>
  <body>
    <script
      id="api-reference"
      data-url="${documentUrl}"
      data-configuration="${escapeAttribute(JSON.stringify(configuration))}"
    ></script>
    <script src="${SCALAR_URL}" integrity="${SCALAR_HASH}" crossorigin="anonymous"></script>
  </body>
</html>
`;

const contentSecurityPolicy = helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: [SCALAR_URL],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
    connectSrc: ["'self'"],
    upgradeInsecureRequests: null,
  },
});

export const buildDocsRouter = (): Router => {
  const router = Router();

  router.get('/', contentSecurityPolicy, (req, res) => {
    res.type('html').send(page(`${req.baseUrl}/openapi.json`));
  });
  router.get('/openapi.json', (_req, res) => {
    res.json(openApiDocument);
  });

  return router;
};
