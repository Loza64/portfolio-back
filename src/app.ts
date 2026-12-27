import 'reflect-metadata';
import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { buildContainer, Container } from 'src/composition-root';
import { buildApiRouter } from 'src/interfaces/http/routes';
import { areDocsEnabled, buildDocsRouter, DOCS_PATH } from 'src/interfaces/http/docs/docs.routes';
import { errorHandler, notFoundHandler } from 'src/shared/middlewares/error-handler.middleware';
import { env } from 'src/shared/config/env';
import { corsConfig, jsonConfig, urlEncodeConfig } from 'src/shared/config/express.config';

export const createApp = (container: Container = buildContainer()): Express => {
  const app = express();

  app.set('trust proxy', env.TRUST_PROXY);
  app.use(helmet());
  app.use(cors(corsConfig));
  app.use(express.json(jsonConfig));
  app.use(express.urlencoded(urlEncodeConfig));
  app.use(morgan('dev'));

  if (areDocsEnabled()) app.use(DOCS_PATH, buildDocsRouter());
  app.use('/api', buildApiRouter(container));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
