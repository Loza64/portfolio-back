import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { localizedText } from 'src/shared/infrastructure/database/localized-text.schema';

export interface CategoryDocument {
  _id: Types.ObjectId;
  name: LocalizedText;
  icon: string;
  order: number;
  createdAt: Date;
}

const categorySchema = new Schema<CategoryDocument>(
  {
    name: localizedText(60),
    icon: { type: String, required: true },
    order: { type: Number, required: true, min: 0 },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

categorySchema.index({ 'name.es': 1 }, { unique: true, sparse: true });

categorySchema.plugin(mongoosePaginate);

export const CategoryModel = model<CategoryDocument, PaginateModel<CategoryDocument>>(
  'Category',
  categorySchema,
);
