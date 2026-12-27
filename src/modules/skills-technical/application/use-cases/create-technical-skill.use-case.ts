import { AppError } from 'src/shared/domain/app-error';
import { UploadService } from 'src/modules/uploads/application/services/upload.service';
import { CategoryRepository } from 'src/modules/categories/domain/category.repository';
import { findCategory } from 'src/modules/skills-technical/application/helpers/find-category';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';
import { CreateTechnicalSkillDto } from 'src/modules/skills-technical/application/dto/create-technical-skill.dto';

export class CreateTechnicalSkillUseCase {
  constructor(
    private readonly technicalSkillRepository: TechnicalSkillRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly uploadService: UploadService,
  ) {}

  async execute(input: CreateTechnicalSkillDto): Promise<TechnicalSkill> {
    const alreadyExists = await this.technicalSkillRepository.existsByName(input.name);
    if (alreadyExists) {
      throw new AppError('conflict', 'Ya existe una habilidad tecnica con ese nombre');
    }

    const category = await findCategory(this.categoryRepository, input.category.id);
    const image = await this.uploadService.getForAttach(input.image.id);

    const skill = new TechnicalSkill(crypto.randomUUID(), input.name, image, category, input.percentage ?? null);

    return this.technicalSkillRepository.save(skill);
  }
}
