import { Request, Response } from 'express';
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

  create = async (req: Request, res: Response): Promise<void> => {
    const service = await this.createServiceUseCase.execute(req.body);
    res.status(201).json(service.toPublic());
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    const page = await this.listServicesUseCase.execute(readPagination(req));
    res.status(200).json(toPublicPage(page));
  };

  findOne = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const service = await this.getServiceUseCase.execute(req.params.id);
    res.status(200).json(service.toPublic());
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const service = await this.updateServiceUseCase.execute(req.params.id, req.body);
    res.status(200).json(service.toPublic());
  };

  remove = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.deleteServiceUseCase.execute(req.params.id);
    res.status(204).end();
  };
}
