import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { localizedText } from 'src/shared/infrastructure/database/localized-text.schema';
import { UPLOAD_MODEL } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

export interface ProjectDocument {
  _id: Types.ObjectId;
  title: string;
  description: LocalizedText;
  imageId?: Types.ObjectId | null;
  experienceId?: Types.ObjectId | null;
  technologyIds?: Types.ObjectId[];
  image?: { url: string; publicId: string };
  links: { github?: string | null; app?: string | null };
  from: string;
  to: string | null;
  createdAt: Date;
}

const projectSchema = new Schema<ProjectDocument>(
  {
    title: { type: String, required: true, unique: true, maxlength: 100 },
    description: localizedText(1000),
    imageId: { type: Schema.Types.ObjectId, ref: UPLOAD_MODEL, default: null, index: true },
    experienceId: { type: Schema.Types.ObjectId, ref: 'About', default: null, index: true },
    technologyIds: { type: [{ type: Schema.Types.ObjectId, ref: 'TechnicalSkill' }], default: [] },
    image: {
      type: new Schema({ url: String, publicId: String }, { _id: false }),
      default: undefined,
    },
    links: {
      github: { type: String, default: null },
      app: { type: String, default: null },
      _id: false,
    },
    from: { type: String, required: true },
    to: { type: String, default: null },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

projectSchema.plugin(mongoosePaginate);

export const ProjectModel = model<ProjectDocument, PaginateModel<ProjectDocument>>('Project', projectSchema);
