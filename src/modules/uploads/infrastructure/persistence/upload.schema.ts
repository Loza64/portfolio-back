import { PaginateModel, Schema, Types, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { UploadData } from 'src/modules/uploads/domain/upload.entity';

export interface UploadDocument extends Omit<UploadData, 'id'> {
  _id: Types.ObjectId;
}

const uploadSchema = new Schema<UploadDocument>(
  {
    publicId: { type: String, required: true, unique: true, maxlength: 255 },
    url: { type: String, required: true, maxlength: 1000 },
    secureUrl: { type: String, required: true, maxlength: 1000 },
    resourceType: { type: String, required: true, maxlength: 20 },
    format: { type: String, default: null },
    originalFilename: { type: String, default: null, maxlength: 255 },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    bytes: { type: Number, default: null },
    phash: { type: String, default: null },
    placeholder: { type: Boolean, default: false },
    blurhash: { type: String, required: true, maxlength: 64 },
    tags: { type: [String], default: null },
    eager: { type: Schema.Types.Mixed, default: null },
    colors: { type: Schema.Types.Mixed, default: null },
    faces: { type: Schema.Types.Mixed, default: null },
    predominant: { type: Schema.Types.Mixed, default: null },
    deletedAt: { type: Date, default: null },
  },
  { versionKey: false, timestamps: true },
);

uploadSchema.index({ createdAt: -1 });
uploadSchema.plugin(mongoosePaginate);

export const UPLOAD_MODEL = 'Upload';
export const UploadModel = model<UploadDocument, PaginateModel<UploadDocument>>(UPLOAD_MODEL, uploadSchema);
