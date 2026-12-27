import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { localizedText } from 'src/shared/infrastructure/database/localized-text.schema';

export interface ProfessionalSkillDocument {
  _id: Types.ObjectId;
  name: LocalizedText;
  icon: string;
  createdAt: Date;
}

const professionalSkillSchema = new Schema<ProfessionalSkillDocument>(
  {
    name: localizedText(60),
    icon: { type: String, required: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

professionalSkillSchema.index({ 'name.es': 1 }, { unique: true, sparse: true });

professionalSkillSchema.plugin(mongoosePaginate);

export const ProfessionalSkillModel = model<ProfessionalSkillDocument, PaginateModel<ProfessionalSkillDocument>>(
  'ProfessionalSkill',
  professionalSkillSchema,
);
