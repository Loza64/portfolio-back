import { Cron } from 'croner';
import { env } from 'src/shared/config/env';
import { errorLog, serverLog } from 'src/shared/logger/logger';
import { UploadService } from 'src/modules/uploads/application/services/upload.service';

export class OrphanUploadsCleanupJob {
  constructor(private readonly uploadService: UploadService) {}

  start(): Cron | null {
    const { enabled, cron } = env.ORPHAN_UPLOADS_CLEANUP;
    if (!enabled) return null;

    return new Cron(
      cron,
      {
        timezone: 'UTC',
        protect: true,
        catch: (err) => errorLog('La limpieza de imágenes huérfanas falló: %O', err),
      },
      async () => {
        await this.runOnce();
      },
    );
  }

  async runOnce(minAgeMinutes = env.ORPHAN_UPLOADS_CLEANUP.minAgeMinutes): Promise<{ deleted: number; failed: number }> {
    const ids = await this.uploadService.findOrphanIds(new Date(Date.now() - minAgeMinutes * 60_000));

    let deleted = 0;
    let failed = 0;
    for (const id of ids) {
      try {
        await this.uploadService.delete(id);
        deleted++;
      } catch (err) {
        failed++;
        errorLog('No se pudo limpiar la imagen huérfana %s: %O', id, err);
      }
    }

    if (ids.length > 0) serverLog(`Imágenes huérfanas: ${deleted} borradas, ${failed} fallidas`);
    return { deleted, failed };
  }
}
