import { AppError } from 'src/shared/errors/AppError';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';

export class GetCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw new AppError('Categoría no encontrada', 404);
    }

    return category;
  }
}
