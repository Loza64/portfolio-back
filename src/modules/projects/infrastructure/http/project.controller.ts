import { Request, Response } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateProjectUseCase } from 'src/modules/projects/application/use-cases/create-project.use-case';
import { ListProjectsUseCase } from 'src/modules/projects/application/use-cases/list-projects.use-case';
import { GetProjectUseCase } from 'src/modules/projects/application/use-cases/get-project.use-case';
import { UpdateProjectUseCase } from 'src/modules/projects/application/use-cases/update-project.use-case';
import { DeleteProjectUseCase } from 'src/modules/projects/application/use-cases/delete-project.use-case';

export class ProjectController {
  constructor(
    private readonly createProjectUseCase: CreateProjectUseCase,
    private readonly listProjectsUseCase: ListProjectsUseCase,
    private readonly getProjectUseCase: GetProjectUseCase,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
  ) { }

  create = async (req: Request, res: Response): Promise<void> => {
    const project = await this.createProjectUseCase.execute(req.body);
    res.status(201).json(project.toPublic());
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    const page = await this.listProjectsUseCase.execute(readPagination(req));
    res.status(200).json(toPublicPage(page));
  };

  findOne = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const project = await this.getProjectUseCase.execute(req.params.id);
    res.status(200).json(project.toPublic());
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const project = await this.updateProjectUseCase.execute(req.params.id, req.body);
    res.status(200).json(project.toPublic());
  };

  remove = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.deleteProjectUseCase.execute(req.params.id);
    res.status(204).end();
  };
}
