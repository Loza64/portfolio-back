import { NewUpload } from 'src/modules/uploads/domain/upload.entity';

export interface FileUpload {
  content: Buffer;
  fileName: string;
  contentType: string;
}

export type StoredMedia = Omit<NewUpload, 'blurhash' | 'originalFilename'>;

export interface MediaStorage {
  upload(file: FileUpload, tags: string[]): Promise<StoredMedia>;
  delete(publicId: string, resourceType: string): Promise<void>;
}
