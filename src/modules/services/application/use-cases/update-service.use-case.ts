import { AppError } from 'src/shared/domain/app-error';
import { Service } from 'src/modules/services/domain/service.entity';
import { ServiceRepository } from 'src/modules/services/domain/service.repository';
import { UpdateServiceDto } from 'src/modules/services/application/dto/update-service.dto';

export class UpdateServiceUseCase {
  constructor(private readonly serviceRepository: ServiceRepository) {}

  async execute(id: string, input: UpdateServiceDto): Promise<Service> {
    const service = await this.serviceRepository.update(id, input);
    if (!service) throw new AppError('notFound', 'Servicio no encontrado');
    return service;
  }
}
