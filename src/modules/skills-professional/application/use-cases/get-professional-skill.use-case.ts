import { AppError } from 'src/shared/domain/app-error';
import { ProfessionalSkill } from 'src/modules/skills-professional/domain/professional-skill.entity';
import { ProfessionalSkillRepository } from 'src/modules/skills-professional/domain/professional-skill.repository';

export class GetProfessionalSkillUseCase {
  constructor(private readonly professionalSkillRepository: ProfessionalSkillRepository) {}

  async execute(id: string): Promise<ProfessionalSkill> {
    const skill = await this.professionalSkillRepository.findById(id);

    if (!skill) {
      throw new AppError('notFound', 'Habilidad profesional no encontrada');
    }

    return skill;
  }
}
