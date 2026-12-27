import { AppError } from 'src/shared/errors/AppError';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

export class DeleteTechnicalSkillUseCase {
  constructor(private readonly technicalSkillRepository: TechnicalSkillRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.technicalSkillRepository.delete(id))) throw new AppError('Habilidad tecnica no encontrada', 404);
  }
}
