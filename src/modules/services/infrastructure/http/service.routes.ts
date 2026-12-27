import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateServiceDto } from 'src/modules/services/application/dto/create-service.dto';
import { UpdateServiceDto } from 'src/modules/services/application/dto/update-service.dto';
import { ServiceController } from 'src/modules/services/infrastructure/http/service.controller';

export const buildServiceRouter = (controller: ServiceController): Router => {
  const router = Router();

  router.post('/', requireAdmin, validateDTO(CreateServiceDto), controller.create);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.patch('/:id', requireAdmin, validateDTO(UpdateServiceDto), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
};
