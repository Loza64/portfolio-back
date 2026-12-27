import { Request, Response, NextFunction } from 'express';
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

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const about = await this.createAboutUseCase.execute(req.body);
      res.status(201).json(about.toPublic());
    } catch (err) {
      next(err);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = await this.listAboutUseCase.execute(readPagination(req));
      res.status(200).json(toPublicPage(page));
    } catch (err) {
      next(err);
    }
  };

  findOne = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const about = await this.getAboutUseCase.execute(req.params.id);
      res.status(200).json(about.toPublic());
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const about = await this.updateAboutUseCase.execute(req.params.id, req.body);
      res.status(200).json(about.toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deleteAboutUseCase.execute(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
}
