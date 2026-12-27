import { AppError } from 'src/shared/errors/AppError';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

export class DeleteCategoryUseCase {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly technicalSkillRepository: TechnicalSkillRepository,
  ) {}

  async execute(id: string): Promise<void> {
    if (await this.technicalSkillRepository.existsByCategory(id)) {
      throw new AppError('La categoría tiene habilidades. Muévelas a otra antes de eliminarla.', 409);
    }
    if (!(await this.categoryRepository.delete(id))) throw new AppError('Categoría no encontrada', 404);
  }
}
