import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateCategoryDto } from 'src/modules/categories/application/dto/create-category.dto';
import { UpdateCategoryDto } from 'src/modules/categories/application/dto/update-category.dto';
import { CategoryController } from 'src/modules/categories/infrastructure/http/category.controller';

export const buildCategoryRouter = (controller: CategoryController): Router => {
  const router = Router();

  router.post('/', requireAdmin, validateDTO(CreateCategoryDto), controller.create);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.patch('/:id', requireAdmin, validateDTO(UpdateCategoryDto), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
};
