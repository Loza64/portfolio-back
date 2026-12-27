import { AppError } from 'src/shared/domain/app-error';
import { UploadService } from 'src/modules/uploads/application/services/upload.service';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';
import { findCategory } from 'src/modules/skills-technical/application/helpers/find-category';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';
import { UpdateTechnicalSkillDto } from 'src/modules/skills-technical/application/dto/update-technical-skill.dto';

export class UpdateTechnicalSkillUseCase {
  constructor(
    private readonly technicalSkillRepository: TechnicalSkillRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly uploadService: UploadService,
  ) {}

  async execute(id: string, input: UpdateTechnicalSkillDto): Promise<TechnicalSkill> {
    const { category, image, ...changes } = input;
    const skill = await this.technicalSkillRepository.update(id, {
      ...changes,
      ...(image && { image: await this.uploadService.getForAttach(image.id) }),
      ...(category && { category: await findCategory(this.categoryRepository, category.id) }),
    });
    if (!skill) throw new AppError('notFound', 'Habilidad tecnica no encontrada');
    return skill;
  }
}
