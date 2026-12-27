import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { Category } from 'src/modules/categories/domain/category.entity';

export type CategoryChanges = Partial<Pick<Category, 'name' | 'icon' | 'order'>>;

export interface CategoryRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Category>>;
  findById(id: string): Promise<Category | null>;
  existsByName(name: LocalizedText): Promise<boolean>;
  save(category: Category): Promise<Category>;
  update(id: string, changes: CategoryChanges): Promise<Category | null>;
  delete(id: string): Promise<boolean>;
}
