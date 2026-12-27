import { Request, Response, NextFunction } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateProjectUseCase } from 'src/modules/projects/application/create-project.use-case';
import { ListProjectsUseCase } from 'src/modules/projects/application/list-projects.use-case';
import { GetProjectUseCase } from 'src/modules/projects/application/get-project.use-case';
import { UpdateProjectUseCase } from 'src/modules/projects/application/update-project.use-case';
import { DeleteProjectUseCase } from 'src/modules/projects/application/delete-project.use-case';

export class ProjectController {
  constructor(
    private readonly createProjectUseCase: CreateProjectUseCase,
    private readonly listProjectsUseCase: ListProjectsUseCase,
    private readonly getProjectUseCase: GetProjectUseCase,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
  ) { }

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const project = await this.createProjectUseCase.execute(req.body);
      res.status(201).json(project.toPublic());
    } catch (err) {
      next(err);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = await this.listProjectsUseCase.execute(readPagination(req));
      res.status(200).json(toPublicPage(page));
    } catch (err) {
      next(err);
    }
  };

  findOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const project = await this.getProjectUseCase.execute(req.params.id as string);
      res.status(200).json(project.toPublic());
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const project = await this.updateProjectUseCase.execute(req.params.id as string, req.body);
      res.status(200).json(project.toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deleteProjectUseCase.execute(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
}
