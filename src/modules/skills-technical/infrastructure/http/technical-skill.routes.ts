import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateTechnicalSkillDto } from 'src/modules/skills-technical/application/dto/create-technical-skill.dto';
import { UpdateTechnicalSkillDto } from 'src/modules/skills-technical/application/dto/update-technical-skill.dto';
import { TechnicalSkillController } from 'src/modules/skills-technical/infrastructure/http/technical-skill.controller';

export const buildTechnicalSkillRouter = (controller: TechnicalSkillController): Router => {
  const router = Router();

  router.post('/', requireAdmin, validateDTO(CreateTechnicalSkillDto), controller.create);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.patch('/:id', requireAdmin, validateDTO(UpdateTechnicalSkillDto), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
};
