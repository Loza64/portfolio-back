import { Upload } from 'src/modules/uploads/domain/upload.entity';
import { UploadDocument } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

interface WithImage {
  imageId?: UploadDocument | null;
  image?: { url: string; publicId: string };
  createdAt: Date;
}

export const toUpload = ({ _id, ...data }: UploadDocument): Upload => new Upload({ ...data, id: String(_id) });

export const toImage = ({ imageId, image, createdAt }: WithImage): Upload | null => {
  if (imageId) return toUpload(imageId);
  return image?.url ? Upload.fromLegacy(image, createdAt) : null;
};
