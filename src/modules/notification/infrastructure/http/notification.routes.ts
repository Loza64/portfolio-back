import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { NotificationController } from 'src/modules/notification/infrastructure/http/notification.controller';

export const buildNotificationRouter = (controller: NotificationController): Router => {
  const router = Router();

  router.get('/notify', requireAdmin, controller.notifyAll);

  return router;
};
