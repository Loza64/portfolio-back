import { Upload } from 'src/modules/uploads/domain/upload.entity';
import { UploadDocument } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

export const toUpload = ({ _id, ...data }: UploadDocument): Upload => new Upload({ ...data, id: String(_id) });
