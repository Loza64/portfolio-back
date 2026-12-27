import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { LocalizedText, toLocalizedText } from 'src/shared/domain/localized-text';
import { ProfessionalSkill } from 'src/modules/skills-professional/domain/professional-skill.entity';
import { ProfessionalSkillChanges, ProfessionalSkillRepository } from 'src/modules/skills-professional/domain/professional-skill.repository';
import { ProfessionalSkillModel, ProfessionalSkillDocument } from 'src/modules/skills-professional/infrastructure/persistence/professional-skill.schema';

const toDomain = (doc: ProfessionalSkillDocument): ProfessionalSkill =>
  new ProfessionalSkill(String(doc._id), toLocalizedText(doc.name), doc.icon, doc.createdAt);

export class MongoProfessionalSkillRepository implements ProfessionalSkillRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<ProfessionalSkill>> {
    return paginate(ProfessionalSkillModel, query, toDomain);
  }

  async findById(id: string): Promise<ProfessionalSkill | null> {
    const doc = await ProfessionalSkillModel.findById(id).lean<ProfessionalSkillDocument>();
    return doc ? toDomain(doc) : null;
  }

  async existsByName(name: LocalizedText): Promise<boolean> {
    const doc = await ProfessionalSkillModel.exists({ 'name.es': name.es });
    return !!doc;
  }

  async save(skill: ProfessionalSkill): Promise<ProfessionalSkill> {
    const doc = await ProfessionalSkillModel.create({
      name: skill.name,
      icon: skill.icon,
      createdAt: skill.createdAt,
    });

    return toDomain(doc.toObject());
  }

  async update(id: string, changes: ProfessionalSkillChanges): Promise<ProfessionalSkill | null> {
    const doc = await ProfessionalSkillModel.findByIdAndUpdate(
      id,
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    ).lean<ProfessionalSkillDocument>();
    return doc ? toDomain(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await ProfessionalSkillModel.findByIdAndDelete(id)) !== null;
  }
}
