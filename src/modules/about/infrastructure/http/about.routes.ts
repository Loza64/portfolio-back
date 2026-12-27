import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateAboutDto } from 'src/modules/about/application/dto/create-about.dto';
import { UpdateAboutDto } from 'src/modules/about/application/dto/update-about.dto';
import { AboutController } from 'src/modules/about/infrastructure/http/about.controller';

export const buildAboutRouter = (controller: AboutController): Router => {
  const router = Router();

  router.post('/', requireAdmin, validateDTO(CreateAboutDto), controller.create);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.patch('/:id', requireAdmin, validateDTO(UpdateAboutDto), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
};
