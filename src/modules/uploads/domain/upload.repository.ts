import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { NewUpload, Upload } from 'src/modules/uploads/domain/upload.entity';

export interface UploadRepository {
  save(upload: NewUpload): Promise<Upload>;
  findById(id: string): Promise<Upload | null>;
  findByPublicId(publicId: string): Promise<Upload | null>;
  findAll(query: PaginationQuery): Promise<PaginationResponse<Upload>>;
  markDeleted(id: string): Promise<Upload | null>;
  unmarkDeleted(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}
