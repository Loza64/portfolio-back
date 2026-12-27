import { AppError } from 'src/shared/errors/AppError';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';

export const findCategory = async (categoryRepository: CategoryRepository, id: string): Promise<Category> => {
  const category = await categoryRepository.findById(id);
  if (!category) throw new AppError(`No existe la categoría con id ${id}.`, 404);
  return category;
};
