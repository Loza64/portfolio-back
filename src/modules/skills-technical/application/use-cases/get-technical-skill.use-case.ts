import { AppError } from 'src/shared/domain/app-error';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

export class GetTechnicalSkillUseCase {
  constructor(private readonly technicalSkillRepository: TechnicalSkillRepository) {}

  async execute(id: string): Promise<TechnicalSkill> {
    const skill = await this.technicalSkillRepository.findById(id);

    if (!skill) {
      throw new AppError('notFound', 'Habilidad tecnica no encontrada');
    }

    return skill;
  }
}
