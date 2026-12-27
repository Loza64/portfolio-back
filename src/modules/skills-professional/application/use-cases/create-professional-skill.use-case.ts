import { AppError } from 'src/shared/domain/app-error';
import { ProfessionalSkill } from 'src/modules/skills-professional/domain/professional-skill.entity';
import { ProfessionalSkillRepository } from 'src/modules/skills-professional/domain/professional-skill.repository';
import { CreateProfessionalSkillDto } from 'src/modules/skills-professional/application/dto/create-professional-skill.dto';

export class CreateProfessionalSkillUseCase {
  constructor(private readonly professionalSkillRepository: ProfessionalSkillRepository) { }

  async execute(input: CreateProfessionalSkillDto): Promise<ProfessionalSkill> {
    const alreadyExists = await this.professionalSkillRepository.existsByName(input.name);
    if (alreadyExists) {
      throw new AppError('conflict', 'Ya existe una habilidad profesional con ese nombre');
    }

    const skill = new ProfessionalSkill(crypto.randomUUID(), input.name, input.icon);

    return this.professionalSkillRepository.save(skill);
  }
}
