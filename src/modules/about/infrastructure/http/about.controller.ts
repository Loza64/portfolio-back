import { Request, Response } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateAboutUseCase } from 'src/modules/about/application/use-cases/create-about.use-case';
import { ListAboutUseCase } from 'src/modules/about/application/use-cases/list-about.use-case';
import { GetAboutUseCase } from 'src/modules/about/application/use-cases/get-about.use-case';
import { UpdateAboutUseCase } from 'src/modules/about/application/use-cases/update-about.use-case';
import { DeleteAboutUseCase } from 'src/modules/about/application/use-cases/delete-about.use-case';

export class AboutController {
  constructor(
    private readonly createAboutUseCase: CreateAboutUseCase,
    private readonly listAboutUseCase: ListAboutUseCase,
    private readonly getAboutUseCase: GetAboutUseCase,
    private readonly updateAboutUseCase: UpdateAboutUseCase,
    private readonly deleteAboutUseCase: DeleteAboutUseCase,
  ) { }

  create = async (req: Request, res: Response): Promise<void> => {
    const about = await this.createAboutUseCase.execute(req.body);
    res.status(201).json(about.toPublic());
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    const page = await this.listAboutUseCase.execute(readPagination(req));
    res.status(200).json(toPublicPage(page));
  };

  findOne = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const about = await this.getAboutUseCase.execute(req.params.id);
    res.status(200).json(about.toPublic());
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const about = await this.updateAboutUseCase.execute(req.params.id, req.body);
    res.status(200).json(about.toPublic());
  };

  remove = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.deleteAboutUseCase.execute(req.params.id);
    res.status(204).end();
  };
}
