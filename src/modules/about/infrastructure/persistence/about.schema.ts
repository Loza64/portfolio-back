import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { localizedText } from 'src/shared/infrastructure/database/localized-text.schema';
import { DEFAULT_ABOUT_ICON } from 'src/modules/about/domain/about.entity';

export interface AboutDocument {
  _id: Types.ObjectId;
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
  from: string;
  to: string | null;
  createdAt: Date;
}

const aboutSchema = new Schema<AboutDocument>(
  {
    title: localizedText(120),
    description: localizedText(1000),
    icon: { type: String, default: DEFAULT_ABOUT_ICON, maxlength: 50 },
    from: { type: String, required: true },
    to: { type: String, default: null },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

aboutSchema.index({ 'title.es': 1 }, { unique: true, sparse: true });

aboutSchema.plugin(mongoosePaginate);

export const AboutModel = model<AboutDocument, PaginateModel<AboutDocument>>('About', aboutSchema);
