import { AppError } from 'src/shared/domain/app-error';
import { ProfessionalSkillRepository } from 'src/modules/skills-professional/domain/professional-skill.repository';

export class DeleteProfessionalSkillUseCase {
  constructor(private readonly professionalSkillRepository: ProfessionalSkillRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.professionalSkillRepository.delete(id))) throw new AppError('notFound', 'Habilidad profesional no encontrada');
  }
}
