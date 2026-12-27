import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { ProfessionalSkill } from 'src/modules/skills-professional/domain/professional-skill.entity';

export type ProfessionalSkillChanges = Partial<Pick<ProfessionalSkill, 'name' | 'icon'>>;

export interface ProfessionalSkillRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<ProfessionalSkill>>;
  findById(id: string): Promise<ProfessionalSkill | null>;
  existsByName(name: LocalizedText): Promise<boolean>;
  save(skill: ProfessionalSkill): Promise<ProfessionalSkill>;
  update(id: string, changes: ProfessionalSkillChanges): Promise<ProfessionalSkill | null>;
  delete(id: string): Promise<boolean>;
}

export const PROFESSIONAL_SKILL_REPOSITORY = Symbol('PROFESSIONAL_SKILL_REPOSITORY');
