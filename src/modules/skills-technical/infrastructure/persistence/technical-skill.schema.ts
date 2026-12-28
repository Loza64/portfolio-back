import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { UPLOAD_MODEL } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

export interface TechnicalSkillDocument {
  _id: Types.ObjectId;
  name: string;
  imageId?: Types.ObjectId | null;
  categoryId?: Types.ObjectId | null;
  percentage?: number | null;
  createdAt: Date;
}

const technicalSkillSchema = new Schema<TechnicalSkillDocument>(
  {
    name: { type: String, required: true, unique: true, maxlength: 100 },
    imageId: { type: Schema.Types.ObjectId, ref: UPLOAD_MODEL, default: null, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    percentage: { type: Number, default: null, min: 0, max: 100 },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

technicalSkillSchema.plugin(mongoosePaginate);

export const TechnicalSkillModel = model<TechnicalSkillDocument, PaginateModel<TechnicalSkillDocument>>('TechnicalSkill', technicalSkillSchema);
