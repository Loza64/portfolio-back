import { Request, Response, NextFunction } from 'express';
import { isMongoId } from 'class-validator';
import { AppError } from 'src/shared/errors/AppError';
import { TechnicalSkillFilter } from 'src/modules/skills-technical/domain/technical-skill.repository';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateTechnicalSkillUseCase } from 'src/modules/skills-technical/application/create-technical-skill.use-case';
import { ListTechnicalSkillsUseCase } from 'src/modules/skills-technical/application/list-technical-skills.use-case';
import { GetTechnicalSkillUseCase } from 'src/modules/skills-technical/application/get-technical-skill.use-case';
import { UpdateTechnicalSkillUseCase } from 'src/modules/skills-technical/application/update-technical-skill.use-case';
import { DeleteTechnicalSkillUseCase } from 'src/modules/skills-technical/application/delete-technical-skill.use-case';

const readFilter = ({ query: { category } }: Request): TechnicalSkillFilter => {
  if (!category) return {};
  if (typeof category !== 'string' || !isMongoId(category)) {
    throw new AppError('category debe ser el id de una categoría de /api/categories.', 400);
  }
  return { categoryId: category };
};

export class TechnicalSkillController {
  constructor(
    private readonly createTechnicalSkillUseCase: CreateTechnicalSkillUseCase,
    private readonly listTechnicalSkillsUseCase: ListTechnicalSkillsUseCase,
    private readonly getTechnicalSkillUseCase: GetTechnicalSkillUseCase,
    private readonly updateTechnicalSkillUseCase: UpdateTechnicalSkillUseCase,
    private readonly deleteTechnicalSkillUseCase: DeleteTechnicalSkillUseCase,
  ) { }

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const skill = await this.createTechnicalSkillUseCase.execute(req.body);
      res.status(201).json(skill.toPublic());
    } catch (err) {
      next(err);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = await this.listTechnicalSkillsUseCase.execute(readPagination(req), readFilter(req));
      res.status(200).json(toPublicPage(page));
    } catch (err) {
      next(err);
    }
  };

  findOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const skill = await this.getTechnicalSkillUseCase.execute(req.params.id as string);
      res.status(200).json(skill.toPublic());
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const skill = await this.updateTechnicalSkillUseCase.execute(req.params.id as string, req.body);
      res.status(200).json(skill.toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deleteTechnicalSkillUseCase.execute(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
}
