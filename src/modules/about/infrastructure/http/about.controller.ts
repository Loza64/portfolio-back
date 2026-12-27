import { Request, Response, NextFunction } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateAboutUseCase } from 'src/modules/about/application/create-about.use-case';
import { ListAboutUseCase } from 'src/modules/about/application/list-about.use-case';
import { GetAboutUseCase } from 'src/modules/about/application/get-about.use-case';
import { UpdateAboutUseCase } from 'src/modules/about/application/update-about.use-case';
import { DeleteAboutUseCase } from 'src/modules/about/application/delete-about.use-case';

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

  findOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const about = await this.getAboutUseCase.execute(req.params.id as string);
      res.status(200).json(about.toPublic());
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const about = await this.updateAboutUseCase.execute(req.params.id as string, req.body);
      res.status(200).json(about.toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deleteAboutUseCase.execute(req.params.id as string);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
}
