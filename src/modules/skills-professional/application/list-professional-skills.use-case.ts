import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { ProfessionalSkill } from 'src/modules/skills-professional/domain/professional-skill.entity';
import { ProfessionalSkillRepository } from 'src/modules/skills-professional/domain/professional-skill.repository';

export class ListProfessionalSkillsUseCase {
  constructor(private readonly professionalSkillRepository: ProfessionalSkillRepository) {}

  execute(query: PaginationQuery): Promise<PaginationResponse<ProfessionalSkill>> {
    return this.professionalSkillRepository.findAll(query);
  }
}
