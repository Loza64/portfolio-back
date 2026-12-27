import { AppError } from 'src/shared/errors/AppError';
import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { errorLog } from 'src/shared/logger/logger';
import { Upload } from 'src/modules/uploads/domain/upload.entity';
import { UploadRepository } from 'src/modules/uploads/domain/upload.repository';
import { UploadUsage } from 'src/modules/uploads/domain/upload-usage.port';
import { FileUpload, MediaStorage } from 'src/modules/uploads/domain/media-storage.port';
import { ImagePlaceholderGenerator } from 'src/modules/uploads/domain/image-placeholder.port';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_FILES_PER_REQUEST,
  normalizeTags,
} from 'src/modules/uploads/domain/upload.rules';

interface PreparedFile {
  file: FileUpload;
  blurhash: string;
}

export class UploadService {
  constructor(
    private readonly uploadRepository: UploadRepository,
    private readonly mediaStorage: MediaStorage,
    private readonly uploadUsage: UploadUsage,
    private readonly imagePlaceholderGenerator: ImagePlaceholderGenerator,
  ) {}

  async upload(file: FileUpload | undefined, tags?: unknown): Promise<Upload> {
    const [created] = await this.uploadMany(file ? [file] : [], tags);
    return created;
  }

  async uploadMany(files: FileUpload[], tags?: unknown): Promise<Upload[]> {
    if (files.length === 0) throw new AppError('No se recibió ninguna imagen.', 400);
    if (files.length > MAX_FILES_PER_REQUEST) {
      throw new AppError(`Se permiten como máximo ${MAX_FILES_PER_REQUEST} imágenes por solicitud.`, 400);
    }

    const prepared: PreparedFile[] = [];
    const errors: AppError[] = [];
    for (const file of files) {
      try {
        prepared.push(await this.prepare(file));
      } catch (err) {
        if (!(err instanceof AppError)) throw err;
        errors.push(err);
      }
    }
    if (errors.length > 0) throw errors.length === 1 ? errors[0] : new AggregateError(errors);

    const normalizedTags = normalizeTags(tags);
    const created: Upload[] = [];
    try {
      for (const item of prepared) created.push(await this.store(item, normalizedTags));
    } catch (err) {
      for (const upload of created) await this.discard(upload);
      throw err;
    }
    return created;
  }

  list(query: PaginationQuery): Promise<PaginationResponse<Upload>> {
    return this.uploadRepository.findAll(query);
  }

  async get(id: string): Promise<Upload> {
    const upload = await this.uploadRepository.findById(id);
    if (!upload) throw this.notFound(id);
    return upload;
  }

  getForAttach(id: string): Promise<Upload> {
    return this.get(id);
  }

  async delete(id: string): Promise<Upload> {
    const upload = await this.uploadRepository.markDeleted(id);
    if (!upload) throw this.notFound(id);

    try {
      if (await this.uploadUsage.isInUse(id)) {
        throw new AppError(
          'La imagen está en uso. Quítala de las entidades que la usan antes de eliminarla.',
          409,
        );
      }
      await this.mediaStorage.delete(upload.data.publicId, upload.data.resourceType);
    } catch (err) {
      await this.uploadRepository.unmarkDeleted(id);
      throw err;
    }

    await this.uploadRepository.remove(id);
    return upload;
  }

  findOrphanIds(olderThan: Date): Promise<string[]> {
    return this.uploadUsage.findOrphanIds(olderThan);
  }

  private async prepare(file: FileUpload): Promise<PreparedFile> {
    if (file.content.length === 0) throw new AppError(`El archivo ${file.fileName} está vacío.`, 400);

    const expected = ALLOWED_IMAGE_TYPES[file.contentType.toLowerCase()];
    if (!expected) {
      throw new AppError(
        `Tipo de archivo no permitido: ${file.fileName}. Solo se aceptan imágenes JPG, PNG, WebP, GIF, AVIF o SVG.`,
        400,
      );
    }

    if ((await this.imagePlaceholderGenerator.detectFormat(file.content)) !== expected) {
      throw new AppError(`El contenido de ${file.fileName} no corresponde a su tipo de archivo.`, 400);
    }

    const blurhash = await this.imagePlaceholderGenerator.computeBlurhash(file.content);
    if (!blurhash) {
      throw new AppError(`No se pudo procesar la imagen ${file.fileName}: está dañada o es demasiado grande.`, 400);
    }

    return { file, blurhash };
  }

  private async store({ file, blurhash }: PreparedFile, tags: string[]): Promise<Upload> {
    const stored = await this.mediaStorage.upload(file, tags);
    try {
      return await this.uploadRepository.save({ ...stored, originalFilename: file.fileName, blurhash });
    } catch (err) {
      await this.discardStored(stored.publicId, stored.resourceType);
      throw err;
    }
  }

  private async discard(upload: Upload): Promise<void> {
    try {
      await this.delete(upload.data.id as string);
    } catch (err) {
      errorLog('No se pudo revertir el upload %s: %O', upload.data.id, err);
    }
  }

  private async discardStored(publicId: string, resourceType: string): Promise<void> {
    try {
      await this.mediaStorage.delete(publicId, resourceType);
    } catch (err) {
      errorLog('Quedó en Cloudinary una imagen sin registro (%s): %O', publicId, err);
    }
  }

  private notFound(id: string): AppError {
    return new AppError(`No existe la imagen con id ${id}.`, 404);
  }
}
