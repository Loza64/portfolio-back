import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateProfessionalSkillDto } from 'src/modules/skills-professional/application/dto/create-professional-skill.dto';
import { UpdateProfessionalSkillDto } from 'src/modules/skills-professional/application/dto/update-professional-skill.dto';
import { ProfessionalSkillController } from 'src/modules/skills-professional/infrastructure/http/professional-skill.controller';

export const buildProfessionalSkillRouter = (controller: ProfessionalSkillController): Router => {
  const router = Router();

  router.post('/', requireAdmin, validateDTO(CreateProfessionalSkillDto), controller.create);
  router.get('/', controller.findAll);
  router.get('/:id', controller.findOne);
  router.patch('/:id', requireAdmin, validateDTO(UpdateProfessionalSkillDto), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
};
