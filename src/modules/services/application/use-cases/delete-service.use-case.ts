import { AppError } from 'src/shared/domain/app-error';
import { ServiceRepository } from 'src/modules/services/domain/service.repository';

export class DeleteServiceUseCase {
  constructor(private readonly serviceRepository: ServiceRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.serviceRepository.delete(id))) throw new AppError('notFound', 'Servicio no encontrado');
  }
}
