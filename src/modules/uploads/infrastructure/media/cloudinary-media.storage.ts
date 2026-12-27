import { v2 as cloudinary, UploadApiOptions, UploadApiResponse } from 'cloudinary';
import { env } from 'src/shared/config/env';
import { AppError } from 'src/shared/domain/app-error';
import { toRecord } from 'src/shared/utils/to-record.util';
import { protect } from 'src/shared/infrastructure/resilience/circuit-breaker.registry';
import { FileUpload, MediaStorage, StoredMedia } from 'src/modules/uploads/domain/media-storage.port';

const { timeoutMs, uploadTimeoutMs } = env.CIRCUIT_BREAKER;

const ANALYSIS: UploadApiOptions = {
  phash: true,
  colors: true,
  faces: true,
  eager: [{ width: 400, height: 400, crop: 'fill', gravity: 'auto' }],
};

const CLIENT_ERROR_CODES = new Set<unknown>([400, 413, 415, 422]);

const RESOURCE_TYPES = ['image', 'video', 'raw'] as const;

const toError = (raw: unknown, action: string): Error => {
  const outer = toRecord(raw);
  const { message, http_code: code } = outer.error ? toRecord(outer.error) : outer;
  return CLIENT_ERROR_CODES.has(code)
    ? new AppError('invalid', `Cloudinary no pudo ${action}: ${message}`)
    : new Error(`Cloudinary no pudo ${action} (${code ?? 'sin código'}): ${message || 'sin detalle'}`);
};

const toStoredMedia = (r: UploadApiResponse): StoredMedia => ({
  publicId: r.public_id,
  url: r.url ?? '',
  secureUrl: r.secure_url ?? '',
  resourceType: r.resource_type ?? 'image',
  format: r.format ?? null,
  width: r.width ?? null,
  height: r.height ?? null,
  bytes: r.bytes ?? null,
  tags: r.tags ?? null,
  placeholder: Boolean(r.placeholder),
  phash: r.phash ?? null,
  colors: r.colors ?? null,
  faces: r.faces ?? null,
  predominant: r.predominant ?? null,
  eager: Array.isArray(r.eager)
    ? r.eager.map((e: { url?: string; secure_url?: string; width?: number; height?: number }) => ({
        url: e.url ?? '',
        secureUrl: e.secure_url ?? '',
        width: e.width ?? 0,
        height: e.height ?? 0,
      }))
    : null,
});

export class CloudinaryMediaStorage implements MediaStorage {
  private readonly protectedUpload = protect(
    'cloudinary.upload',
    (file: FileUpload, tags: string[]) => this.doUpload(file, tags),
    uploadTimeoutMs,
  );
  private readonly protectedDelete = protect(
    'cloudinary.destroy',
    (publicId: string, resourceType: string) => this.doDelete(publicId, resourceType),
    timeoutMs,
  );

  constructor(private readonly folder: string) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  upload(file: FileUpload, tags: string[]): Promise<StoredMedia> {
    return this.protectedUpload(file, tags);
  }

  delete(publicId: string, resourceType: string): Promise<void> {
    return this.protectedDelete(publicId, resourceType);
  }

  private doUpload(file: FileUpload, tags: string[]): Promise<StoredMedia> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          ...ANALYSIS,
          resource_type: 'image',
          folder: this.folder,
          tags,
          use_filename: true,
          unique_filename: true,
          filename_override: file.fileName,
          overwrite: false,
          timeout: uploadTimeoutMs,
        },
        (error, result) => {
          if (error || !result) reject(toError(error ?? { message: 'respuesta vacía' }, 'subir la imagen'));
          else resolve(toStoredMedia(result));
        },
      );
      stream.on('error', reject);
      stream.end(file.content);
    });
  }

  private async doDelete(publicId: string, resourceType: string): Promise<void> {
    try {
      const options = {
        resource_type: RESOURCE_TYPES.find((type) => type === resourceType) ?? 'image',
        invalidate: true,
        timeout: timeoutMs,
      };
      await cloudinary.uploader.destroy(publicId, options);
    } catch (err) {
      throw toError(err, 'eliminar la imagen');
    }
  }
}
