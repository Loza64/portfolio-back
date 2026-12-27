import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';
import { TechnicalSkillFilter, TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

export class ListTechnicalSkillsUseCase {
  constructor(private readonly technicalSkillRepository: TechnicalSkillRepository) {}

  execute(query: PaginationQuery, filter: TechnicalSkillFilter = {}): Promise<PaginationResponse<TechnicalSkill>> {
    return this.technicalSkillRepository.findAll(query, filter);
  }
}
