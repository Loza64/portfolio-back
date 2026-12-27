import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateProjectDto } from 'src/modules/projects/application/dto/create-project.dto';
import { UpdateProjectDto } from 'src/modules/projects/application/dto/update-project.dto';
import { ProjectController } from 'src/modules/projects/infrastructure/http/project.controller';

export const buildProjectRouter = (controller: ProjectController): Router => {
  const router = Router();

  router.post('/', requireAdmin, validateDTO(CreateProjectDto), controller.create);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.patch('/:id', requireAdmin, validateDTO(UpdateProjectDto), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
};
