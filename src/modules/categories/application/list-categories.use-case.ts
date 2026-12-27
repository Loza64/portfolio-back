import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';

export class ListCategoriesUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  execute(query: PaginationQuery): Promise<PaginationResponse<Category>> {
    return this.categoryRepository.findAll(query);
  }
}
