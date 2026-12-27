import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { LocalizedText, toLocalizedText } from 'src/shared/domain/localized-text';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryChanges, CategoryRepository } from 'src/modules/categories/domain/category.repository';
import { CategoryModel, CategoryDocument } from 'src/modules/categories/infrastructure/persistence/category.schema';

export const toCategory = (doc: CategoryDocument): Category =>
  new Category(String(doc._id), toLocalizedText(doc.name), doc.icon, doc.order, doc.createdAt);

export class MongoCategoryRepository implements CategoryRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Category>> {
    return paginate(CategoryModel, query, toCategory, { sort: { order: 1, _id: 1 } });
  }

  async findById(id: string): Promise<Category | null> {
    const doc = await CategoryModel.findById(id).lean<CategoryDocument>();
    return doc ? toCategory(doc) : null;
  }

  async existsByName(name: LocalizedText): Promise<boolean> {
    const doc = await CategoryModel.exists({ 'name.es': name.es });
    return !!doc;
  }

  async save(category: Category): Promise<Category> {
    const doc = await CategoryModel.create({
      name: category.name,
      icon: category.icon,
      order: category.order,
      createdAt: category.createdAt,
    });

    return toCategory(doc.toObject());
  }

  async update(id: string, changes: CategoryChanges): Promise<Category | null> {
    const doc = await CategoryModel.findByIdAndUpdate(
      id,
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    ).lean<CategoryDocument>();
    return doc ? toCategory(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await CategoryModel.findByIdAndDelete(id)) !== null;
  }
}
