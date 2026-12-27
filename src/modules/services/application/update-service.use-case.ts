import { AppError } from 'src/shared/errors/AppError';
import { Service } from 'src/modules/services/domain/service.entity';
import { ServiceRepository } from 'src/modules/services/domain/service.repository';
import { UpdateServiceDto } from 'src/modules/services/application/update-service.dto';

export class UpdateServiceUseCase {
  constructor(private readonly serviceRepository: ServiceRepository) {}

  async execute(id: string, input: UpdateServiceDto): Promise<Service> {
    const service = await this.serviceRepository.update(id, input);
    if (!service) throw new AppError('Servicio no encontrado', 404);
    return service;
  }
}
