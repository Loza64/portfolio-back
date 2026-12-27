import { AppError } from 'src/shared/domain/app-error';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';
import { UpdateCategoryDto } from 'src/modules/categories/application/dto/update-category.dto';

export class UpdateCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(id: string, input: UpdateCategoryDto): Promise<Category> {
    const category = await this.categoryRepository.update(id, input);
    if (!category) throw new AppError('notFound', 'Categoría no encontrada');
    return category;
  }
}
