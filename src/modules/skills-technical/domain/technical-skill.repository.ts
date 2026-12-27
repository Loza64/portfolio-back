import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';

export type TechnicalSkillChanges = Partial<Pick<TechnicalSkill, 'name' | 'image' | 'category' | 'percentage'>>;

export interface TechnicalSkillFilter {
  categoryId?: string;
}

export interface TechnicalSkillRepository {
  findAll(query: PaginationQuery, filter?: TechnicalSkillFilter): Promise<PaginationResponse<TechnicalSkill>>;
  findById(id: string): Promise<TechnicalSkill | null>;
  existsByName(name: string): Promise<boolean>;
  existsByCategory(categoryId: string): Promise<boolean>;
  save(skill: TechnicalSkill): Promise<TechnicalSkill>;
  update(id: string, changes: TechnicalSkillChanges): Promise<TechnicalSkill | null>;
  delete(id: string): Promise<boolean>;
}

export const TECHNICAL_SKILL_REPOSITORY = Symbol('TECHNICAL_SKILL_REPOSITORY');
