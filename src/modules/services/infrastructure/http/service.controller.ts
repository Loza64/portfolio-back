import { Request, Response, NextFunction } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateServiceUseCase } from 'src/modules/services/application/use-cases/create-service.use-case';
import { ListServicesUseCase } from 'src/modules/services/application/use-cases/list-services.use-case';
import { GetServiceUseCase } from 'src/modules/services/application/use-cases/get-service.use-case';
import { UpdateServiceUseCase } from 'src/modules/services/application/use-cases/update-service.use-case';
import { DeleteServiceUseCase } from 'src/modules/services/application/use-cases/delete-service.use-case';

export class ServiceController {
  constructor(
    private readonly createServiceUseCase: CreateServiceUseCase,
    private readonly listServicesUseCase: ListServicesUseCase,
    private readonly getServiceUseCase: GetServiceUseCase,
    private readonly updateServiceUseCase: UpdateServiceUseCase,
    private readonly deleteServiceUseCase: DeleteServiceUseCase,
  ) { }

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const service = await this.createServiceUseCase.execute(req.body);
      res.status(201).json(service.toPublic());
    } catch (err) {
      next(err);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = await this.listServicesUseCase.execute(readPagination(req));
      res.status(200).json(toPublicPage(page));
    } catch (err) {
      next(err);
    }
  };

  findOne = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const service = await this.getServiceUseCase.execute(req.params.id);
      res.status(200).json(service.toPublic());
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const service = await this.updateServiceUseCase.execute(req.params.id, req.body);
      res.status(200).json(service.toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deleteServiceUseCase.execute(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
}
