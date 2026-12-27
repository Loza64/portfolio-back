import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { Service } from 'src/modules/services/domain/service.entity';

export type ServiceChanges = Partial<Pick<Service, 'name' | 'description' | 'icon'>>;

export interface ServiceRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Service>>;
  findById(id: string): Promise<Service | null>;
  existsByName(name: LocalizedText): Promise<boolean>;
  save(service: Service): Promise<Service>;
  update(id: string, changes: ServiceChanges): Promise<Service | null>;
  delete(id: string): Promise<boolean>;
}
