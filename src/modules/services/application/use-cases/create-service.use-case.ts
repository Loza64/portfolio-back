import { AppError } from 'src/shared/domain/app-error';
import { Service } from 'src/modules/services/domain/service.entity';
import { ServiceRepository } from 'src/modules/services/domain/service.repository';
import { CreateServiceDto } from 'src/modules/services/application/dto/create-service.dto';

export class CreateServiceUseCase {
  constructor(private readonly serviceRepository: ServiceRepository) { }

  async execute(input: CreateServiceDto): Promise<Service> {
    const alreadyExists = await this.serviceRepository.existsByName(input.name);
    if (alreadyExists) {
      throw new AppError('conflict', 'Ya existe un servicio con ese nombre');
    }

    const service = new Service(crypto.randomUUID(), input.name, input.description, input.icon);

    return this.serviceRepository.save(service);
  }
}
