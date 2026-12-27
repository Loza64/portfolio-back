import sharp from 'sharp';
import { PaginationQuery } from 'src/shared/domain/pagination';
import { AppError } from 'src/shared/errors/AppError';
import { UploadService } from 'src/modules/uploads/application/upload.service';
import { NewUpload, Upload } from 'src/modules/uploads/domain/upload.entity';
import { UploadRepository } from 'src/modules/uploads/domain/upload.repository';
import { FileUpload, MediaStorage, StoredMedia } from 'src/modules/uploads/domain/media-storage.port';
import { SharpImagePlaceholderGenerator } from 'src/modules/uploads/infrastructure/media/sharp-image-placeholder.generator';

const stored = (publicId: string): StoredMedia => ({
  publicId,
  url: `http://res.cloudinary.com/demo/image/upload/v1/${publicId}.png`,
  secureUrl: `https://res.cloudinary.com/demo/image/upload/v1/${publicId}.png`,
  resourceType: 'image',
  format: 'png',
  width: 8,
  height: 8,
  bytes: 100,
  phash: 'abc',
  placeholder: false,
  tags: ['general'],
  eager: [],
  colors: null,
  faces: null,
  predominant: null,
});

class InMemoryUploads implements UploadRepository {
  rows = new Map<string, Upload>();
  failOnSave = 0;
  private next = 1;

  async save(upload: NewUpload): Promise<Upload> {
    if (this.next === this.failOnSave) throw new Error('base de datos caida');
    const now = new Date();
    const created = new Upload({ ...upload, id: String(this.next++), createdAt: now, updatedAt: now, deletedAt: null });
    this.rows.set(created.data.id as string, created);
    return created;
  }
  async findById(id: string) {
    const row = this.rows.get(id);
    return row && !row.data.deletedAt ? row : null;
  }
  async findByPublicId() {
    return null;
  }
  async findAll({ page, pageSize }: PaginationQuery) {
    const data = [...this.rows.values()];
    return { data, pagination: { total: data.length, page, pageSize, nextCursor: '', pageCount: 1 } };
  }
  async markDeleted(id: string) {
    return this.mark(id, new Date());
  }
  async unmarkDeleted(id: string) {
    this.mark(id, null);
  }
  async remove(id: string) {
    this.rows.delete(id);
  }
  private mark(id: string, deletedAt: Date | null) {
    const row = this.rows.get(id);
    if (!row) return null;
    const updated = new Upload({ ...row.data, deletedAt });
    this.rows.set(id, updated);
    return updated;
  }
}

describe('UploadService', () => {
  let png: Buffer;
  let uploads: InMemoryUploads;
  let storage: jest.Mocked<MediaStorage>;
  let usage: { isInUse: jest.Mock; findOrphanIds: jest.Mock };
  let service: UploadService;

  const file = (over: Partial<FileUpload> = {}): FileUpload => ({
    content: png,
    fileName: 'logo.png',
    contentType: 'image/png',
    ...over,
  });

  beforeAll(async () => {
    png = await sharp({ create: { width: 40, height: 20, channels: 3, background: '#e03030' } }).png().toBuffer();
  });

  beforeEach(() => {
    let n = 1;
    uploads = new InMemoryUploads();
    storage = {
      upload: jest.fn(async (_file: FileUpload, _tags: string[]) => stored(`img${n++}`)),
      delete: jest.fn().mockResolvedValue(undefined),
    };
    usage = { isInUse: jest.fn().mockResolvedValue(false), findOrphanIds: jest.fn().mockResolvedValue([]) };
    service = new UploadService(uploads, storage, usage, new SharpImagePlaceholderGenerator());
  });

  it('guarda la imagen con su blurhash y expone la url de placeholder', async () => {
    const result = (await service.upload(file(), 'web, WEB,logo')).toPublic();

    expect(result.blurhash).toHaveLength(28);
    expect(result.originalFilename).toBe('logo.png');
    expect(result.placeholderUrl).toBe(
      'https://res.cloudinary.com/demo/image/upload/w_40,e_blur:1000,q_auto:low,f_auto/v1/img1.png',
    );
    expect(storage.upload).toHaveBeenCalledWith(expect.anything(), ['web', 'logo']);
  });

  it('acepta SVG y tambien le calcula el blurhash', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="red"/></svg>');
    const result = await service.upload(file({ content: svg, fileName: 'a.svg', contentType: 'image/svg+xml' }));
    expect(result.data.blurhash).toHaveLength(28);
  });

  it.each([
    ['un PDF', { contentType: 'application/pdf', content: Buffer.from('%PDF-1.7') }],
    ['un video', { contentType: 'video/mp4' }],
    ['HTML disfrazado de PNG', { content: Buffer.from('<html></html>') }],
    ['un PNG declarado como JPEG', { contentType: 'image/jpeg' }],
    ['un archivo vacio', { content: Buffer.alloc(0) }],
  ])('rechaza %s sin llegar a subirlo', async (_name, over) => {
    await expect(service.upload(file(over))).rejects.toMatchObject({ statusCode: 400 });
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('rechaza una imagen danada: no se guarda nada sin blurhash', async () => {
    await expect(service.upload(file({ content: png.subarray(0, 45) }))).rejects.toMatchObject({ statusCode: 400 });
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('exige al menos un archivo y limita la cantidad', async () => {
    await expect(service.upload(undefined)).rejects.toMatchObject({ statusCode: 400 });
    await expect(service.uploadMany(Array(11).fill(file()))).rejects.toMatchObject({ statusCode: 400 });
  });

  it('si una imagen del lote es invalida no sube ninguna', async () => {
    await expect(service.uploadMany([file(), file({ contentType: 'text/plain' })])).rejects.toBeInstanceOf(AppError);
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('si falla la base de datos a mitad del lote, revierte todo', async () => {
    uploads.failOnSave = 2;
    await expect(service.uploadMany([file(), file()])).rejects.toThrow('base de datos caida');
    expect(storage.delete.mock.calls.map(([id]) => id)).toEqual(['img2', 'img1']);
    expect(uploads.rows.size).toBe(0);
  });

  it('no elimina una imagen en uso', async () => {
    const { data } = await service.upload(file());
    usage.isInUse.mockResolvedValue(true);

    await expect(service.delete(data.id as string)).rejects.toMatchObject({ statusCode: 409 });
    expect(storage.delete).not.toHaveBeenCalled();
    await expect(service.get(data.id as string)).resolves.toBeDefined();
  });

  it('si Cloudinary falla al borrar, conserva el registro', async () => {
    const { data } = await service.upload(file());
    storage.delete.mockRejectedValue(new AppError('caido', 503));

    await expect(service.delete(data.id as string)).rejects.toMatchObject({ statusCode: 503 });
    await expect(service.get(data.id as string)).resolves.toBeDefined();
  });

  it('elimina el registro y el archivo', async () => {
    const { data } = await service.upload(file());
    await service.delete(data.id as string);

    expect(storage.delete).toHaveBeenCalledWith('img1', 'image');
    await expect(service.get(data.id as string)).rejects.toMatchObject({ statusCode: 404 });
  });
});
