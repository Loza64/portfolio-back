import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { Service } from 'src/modules/services/domain/service.entity';
import { ServiceRepository } from 'src/modules/services/domain/service.repository';

export class ListServicesUseCase {
  constructor(private readonly serviceRepository: ServiceRepository) {}

  execute(query: PaginationQuery): Promise<PaginationResponse<Service>> {
    return this.serviceRepository.findAll(query);
  }
}
