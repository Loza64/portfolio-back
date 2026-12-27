import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { About } from 'src/modules/about/domain/about.entity';
import { AboutRepository } from 'src/modules/about/domain/about.repository';

export class ListAboutUseCase {
  constructor(private readonly aboutRepository: AboutRepository) {}

  execute(query: PaginationQuery): Promise<PaginationResponse<About>> {
    return this.aboutRepository.findAll(query);
  }
}
