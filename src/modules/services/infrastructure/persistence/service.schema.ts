import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { localizedText } from 'src/shared/infrastructure/database/localized-text.schema';

export interface ServiceDocument {
  _id: Types.ObjectId;
  name: LocalizedText;
  description?: LocalizedText | null;
  icon: string;
  createdAt: Date;
}

const serviceSchema = new Schema<ServiceDocument>(
  {
    name: localizedText(60),
    description: localizedText(160),
    icon: { type: String, required: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

serviceSchema.index({ 'name.es': 1 }, { unique: true, sparse: true });

serviceSchema.plugin(mongoosePaginate);

export const ServiceModel = model<ServiceDocument, PaginateModel<ServiceDocument>>(
  'Service',
  serviceSchema,
);
