import { AppError } from 'src/shared/domain/app-error';
import { ProfessionalSkill } from 'src/modules/skills-professional/domain/professional-skill.entity';
import { ProfessionalSkillRepository } from 'src/modules/skills-professional/domain/professional-skill.repository';
import { UpdateProfessionalSkillDto } from 'src/modules/skills-professional/application/dto/update-professional-skill.dto';

export class UpdateProfessionalSkillUseCase {
  constructor(private readonly professionalSkillRepository: ProfessionalSkillRepository) {}

  async execute(id: string, input: UpdateProfessionalSkillDto): Promise<ProfessionalSkill> {
    const skill = await this.professionalSkillRepository.update(id, input);
    if (!skill) throw new AppError('notFound', 'Habilidad profesional no encontrada');
    return skill;
  }
}
