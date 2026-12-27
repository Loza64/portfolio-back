import { AppError } from 'src/shared/errors/AppError';
import { Service } from 'src/modules/services/domain/service.entity';
import { ServiceRepository } from 'src/modules/services/domain/service.repository';

export class GetServiceUseCase {
  constructor(private readonly serviceRepository: ServiceRepository) {}

  async execute(id: string): Promise<Service> {
    const service = await this.serviceRepository.findById(id);

    if (!service) {
      throw new AppError('Servicio no encontrado', 404);
    }

    return service;
  }
}
