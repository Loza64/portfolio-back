import { Router } from 'express';
import { Container } from 'src/composition-root';
import healthRoutes from 'src/modules/health/infrastructure/http/health.routes';
import { buildNotificationRouter } from 'src/modules/notification/infrastructure/http/notification.routes';
import { buildCategoryRouter } from 'src/modules/categories/infrastructure/http/category.routes';
import { buildServiceRouter } from 'src/modules/services/infrastructure/http/service.routes';
import { buildAboutRouter } from 'src/modules/about/infrastructure/http/about.routes';
import { buildMessageRouter } from 'src/modules/messages/infrastructure/http/message.routes';
import { buildProjectRouter } from 'src/modules/projects/infrastructure/http/project.routes';
import { buildUploadRouter } from 'src/modules/uploads/infrastructure/http/upload.routes';
import { buildSkillsRouter } from 'src/interfaces/http/skills.routes';

export const buildApiRouter = (container: Container): Router => {
  const router = Router();

  router.use('/health', healthRoutes);
  router.use('/notifications', buildNotificationRouter(container.cradle.notificationController));
  router.use('/about', buildAboutRouter(container.cradle.aboutController));
  router.use('/services', buildServiceRouter(container.cradle.serviceController));
  router.use('/categories', buildCategoryRouter(container.cradle.categoryController));
  router.use('/messages', buildMessageRouter(container.cradle.messageController));
  router.use('/projects', buildProjectRouter(container.cradle.projectController));
  router.use('/uploads', buildUploadRouter(container.cradle.uploadController));
  router.use('/skills', buildSkillsRouter(container));

  return router;
};
