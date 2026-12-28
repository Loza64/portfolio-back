import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';
import { TechnicalSkillChanges, TechnicalSkillFilter, TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';
import { TechnicalSkillModel, TechnicalSkillDocument } from 'src/modules/skills-technical/infrastructure/persistence/technical-skill.schema';
import { toUpload } from 'src/modules/uploads/infrastructure/persistence/upload.mapper';
import { UploadDocument } from 'src/modules/uploads/infrastructure/persistence/upload.schema';
import { CategoryDocument } from 'src/modules/categories/infrastructure/persistence/category.schema';
import { toCategory } from 'src/modules/categories/infrastructure/persistence/category.mapper';

type Populated = Omit<TechnicalSkillDocument, 'categoryId' | 'imageId'> & {
  categoryId?: CategoryDocument | null;
  imageId?: UploadDocument | null;
};

const RELATIONS = [{ path: 'imageId' }, { path: 'categoryId' }];

const toDomain = (doc: Populated): TechnicalSkill =>
  new TechnicalSkill(
    String(doc._id),
    doc.name,
    doc.imageId ? toUpload(doc.imageId) : null,
    doc.categoryId ? toCategory(doc.categoryId) : null,
    doc.percentage ?? null,
    doc.createdAt,
  );

export class MongoTechnicalSkillRepository implements TechnicalSkillRepository {
  findAll(
    query: PaginationQuery,
    { categoryId }: TechnicalSkillFilter = {},
  ): Promise<PaginationResponse<TechnicalSkill>> {
    return paginate(TechnicalSkillModel, query, toDomain, {
      filter: categoryId ? { categoryId } : {},
      populate: RELATIONS,
    });
  }

  async findById(id: string): Promise<TechnicalSkill | null> {
    const doc = await TechnicalSkillModel.findById(id).populate(RELATIONS).lean<Populated>();
    return doc ? toDomain(doc) : null;
  }

  async findByIds(ids: string[]): Promise<TechnicalSkill[]> {
    const docs = await TechnicalSkillModel.find({ _id: { $in: ids } }).populate(RELATIONS).lean<Populated[]>();
    return docs.map(toDomain);
  }

  async existsByName(name: string): Promise<boolean> {
    const doc = await TechnicalSkillModel.exists({ name });
    return !!doc;
  }

  async existsByCategory(categoryId: string): Promise<boolean> {
    return (await TechnicalSkillModel.exists({ categoryId })) !== null;
  }

  async save(skill: TechnicalSkill): Promise<TechnicalSkill> {
    const doc = await TechnicalSkillModel.create({
      name: skill.name,
      imageId: skill.image?.data.id,
      categoryId: skill.category?.id,
      percentage: skill.percentage,
      createdAt: skill.createdAt,
    });

    return new TechnicalSkill(String(doc._id), skill.name, skill.image, skill.category, skill.percentage, doc.createdAt);
  }

  async update(id: string, { category, image, ...changes }: TechnicalSkillChanges): Promise<TechnicalSkill | null> {
    const relations = { ...(category && { categoryId: category.id }), ...(image && { imageId: image.data.id }) };
    const doc = await TechnicalSkillModel.findByIdAndUpdate(
      id,
      { $set: { ...changes, ...relations } },
      { returnDocument: 'after', runValidators: true },
    )
      .populate(RELATIONS)
      .lean<Populated>();
    return doc ? toDomain(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await TechnicalSkillModel.findByIdAndDelete(id)) !== null;
  }
}
