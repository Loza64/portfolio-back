import { Request, Response, NextFunction } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateProfessionalSkillUseCase } from 'src/modules/skills-professional/application/create-professional-skill.use-case';
import { ListProfessionalSkillsUseCase } from 'src/modules/skills-professional/application/list-professional-skills.use-case';
import { GetProfessionalSkillUseCase } from 'src/modules/skills-professional/application/get-professional-skill.use-case';
import { UpdateProfessionalSkillUseCase } from 'src/modules/skills-professional/application/update-professional-skill.use-case';
import { DeleteProfessionalSkillUseCase } from 'src/modules/skills-professional/application/delete-professional-skill.use-case';

export class ProfessionalSkillController {
  constructor(
    private readonly createProfessionalSkillUseCase: CreateProfessionalSkillUseCase,
    private readonly listProfessionalSkillsUseCase: ListProfessionalSkillsUseCase,
    private readonly getProfessionalSkillUseCase: GetProfessionalSkillUseCase,
    private readonly updateProfessionalSkillUseCase: UpdateProfessionalSkillUseCase,
    private readonly deleteProfessionalSkillUseCase: DeleteProfessionalSkillUseCase,
  ) { }

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const skill = await this.createProfessionalSkillUseCase.execute(req.body);
      res.status(201).json(skill.toPublic());
    } catch (err) {
      next(err);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = await this.listProfessionalSkillsUseCase.execute(readPagination(req));
      res.status(200).json(toPublicPage(page));
    } catch (err) {
      next(err);
    }
  };

  findOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const skill = await this.getProfessionalSkillUseCase.execute(req.params.id as string);
      res.status(200).json(skill.toPublic());
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const skill = await this.updateProfessionalSkillUseCase.execute(req.params.id as string, req.body);
      res.status(200).json(skill.toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deleteProfessionalSkillUseCase.execute(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
}
