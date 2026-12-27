import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { uploadsLimiter } from 'src/shared/middlewares/rate-limit.middleware';
import { uploadImage, uploadImages } from 'src/modules/uploads/infrastructure/http/upload-file.middleware';
import { UploadController } from 'src/modules/uploads/infrastructure/http/upload.controller';

export const buildUploadRouter = (controller: UploadController): Router => {
  const router = Router();

  router.use(requireAdmin);
  router.post('/', uploadsLimiter, uploadImage, controller.create);
  router.post('/many', uploadsLimiter, uploadImages, controller.createMany);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.delete('/:id', controller.remove);

  return router;
};
