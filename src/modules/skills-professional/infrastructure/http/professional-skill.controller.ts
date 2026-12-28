import { Request, Response } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateProfessionalSkillUseCase } from 'src/modules/skills-professional/application/use-cases/create-professional-skill.use-case';
import { ListProfessionalSkillsUseCase } from 'src/modules/skills-professional/application/use-cases/list-professional-skills.use-case';
import { GetProfessionalSkillUseCase } from 'src/modules/skills-professional/application/use-cases/get-professional-skill.use-case';
import { UpdateProfessionalSkillUseCase } from 'src/modules/skills-professional/application/use-cases/update-professional-skill.use-case';
import { DeleteProfessionalSkillUseCase } from 'src/modules/skills-professional/application/use-cases/delete-professional-skill.use-case';

export class ProfessionalSkillController {
  constructor(
    private readonly createProfessionalSkillUseCase: CreateProfessionalSkillUseCase,
    private readonly listProfessionalSkillsUseCase: ListProfessionalSkillsUseCase,
    private readonly getProfessionalSkillUseCase: GetProfessionalSkillUseCase,
    private readonly updateProfessionalSkillUseCase: UpdateProfessionalSkillUseCase,
    private readonly deleteProfessionalSkillUseCase: DeleteProfessionalSkillUseCase,
  ) { }

  create = async (req: Request, res: Response): Promise<void> => {
    const skill = await this.createProfessionalSkillUseCase.execute(req.body);
    res.status(201).json(skill.toPublic());
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    const page = await this.listProfessionalSkillsUseCase.execute(readPagination(req));
    res.status(200).json(toPublicPage(page));
  };

  findOne = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const skill = await this.getProfessionalSkillUseCase.execute(req.params.id);
    res.status(200).json(skill.toPublic());
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const skill = await this.updateProfessionalSkillUseCase.execute(req.params.id, req.body);
    res.status(200).json(skill.toPublic());
  };

  remove = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.deleteProfessionalSkillUseCase.execute(req.params.id);
    res.status(204).end();
  };
}
