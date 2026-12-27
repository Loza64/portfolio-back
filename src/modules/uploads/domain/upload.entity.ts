import { buildPlaceholderUrl } from 'src/modules/uploads/domain/upload.rules';

export interface EagerVariant {
  url: string;
  secureUrl: string;
  width: number;
  height: number;
}

export interface UploadData {
  id: string | null;
  publicId: string;
  url: string;
  secureUrl: string;
  resourceType: string;
  format: string | null;
  originalFilename: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
  phash: string | null;
  placeholder: boolean;
  blurhash: string | null;
  tags: string[] | null;
  eager: EagerVariant[] | null;
  colors: unknown;
  faces: unknown;
  predominant: unknown;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export type NewUpload = Omit<UploadData, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>;

export class Upload {
  constructor(public readonly data: UploadData) {}

  static fromLegacy(image: { url: string; publicId: string }, createdAt: Date): Upload {
    return new Upload({
      id: null,
      publicId: image.publicId,
      url: image.url,
      secureUrl: image.url.replace(/^http:/, 'https:'),
      resourceType: 'image',
      format: null,
      originalFilename: null,
      width: null,
      height: null,
      bytes: null,
      phash: null,
      placeholder: false,
      blurhash: null,
      tags: null,
      eager: null,
      colors: null,
      faces: null,
      predominant: null,
      createdAt,
      updatedAt: createdAt,
      deletedAt: null,
    });
  }

  toPublic() {
    const u = this.data;
    return {
      id: u.id,
      url: u.url,
      secureUrl: u.secureUrl,
      resourceType: u.resourceType,
      format: u.format,
      originalFilename: u.originalFilename,
      width: u.width,
      height: u.height,
      bytes: u.bytes,
      tags: u.tags,
      eager: u.eager,
      createdAt: u.createdAt,
      blurhash: u.blurhash,
      placeholderUrl: buildPlaceholderUrl(u.secureUrl, u.resourceType),
    };
  }
}
