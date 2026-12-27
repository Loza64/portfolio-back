import http from 'http';
import { createApp } from 'src/app';
import { areDocsEnabled, DOCS_PATH } from 'src/interfaces/http/docs/docs.routes';
import { buildContainer } from 'src/composition-root';
import { env } from 'src/shared/config/env';
import { serverLog, errorLog } from 'src/shared/logger/logger';
import { initSocket } from 'src/shared/realtime/websocket/socket.gateway';
import { connectDatabase } from 'src/shared/infrastructure/database/mongoose.connection';

const start = async (): Promise<void> => {
  try {
    await connectDatabase();

    const container = buildContainer();
    const httpServer = http.createServer(createApp(container));
    initSocket(httpServer);
    httpServer.listen(env.PORT, () => {
      const url = `http://localhost:${env.PORT}`;
      serverLog(`Running on ${url}`);
      if (areDocsEnabled()) serverLog(`Scalar on ${url}${DOCS_PATH}`);
    });

    if (env.MONGO_URI) container.cradle.orphanUploadsCleanupJob.start();
  } catch (err) {
    errorLog('No se pudo iniciar el servidor: %O', err);
    process.exit(1);
  }
};

void start();
