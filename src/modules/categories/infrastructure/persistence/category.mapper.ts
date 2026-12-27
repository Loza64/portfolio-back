import { toLocalizedText } from 'src/shared/domain/localized-text';
import { Category } from 'src/modules/categories/domain/category.entity';
import { CategoryDocument } from 'src/modules/categories/infrastructure/persistence/category.schema';

export const toCategory = (doc: CategoryDocument): Category =>
  new Category(String(doc._id), toLocalizedText(doc.name), doc.icon, doc.order, doc.createdAt);
