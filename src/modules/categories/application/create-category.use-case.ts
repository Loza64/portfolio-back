import { AppError } from 'src/shared/errors/AppError';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';
import { CreateCategoryDto } from 'src/modules/categories/application/create-category.dto';

export class CreateCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) { }

  async execute(input: CreateCategoryDto): Promise<Category> {
    const alreadyExists = await this.categoryRepository.existsByName(input.name);
    if (alreadyExists) {
      throw new AppError('Ya existe una categoría con ese nombre', 409);
    }

    const category = new Category(crypto.randomUUID(), input.name, input.icon, input.order);

    return this.categoryRepository.save(category);
  }
}
