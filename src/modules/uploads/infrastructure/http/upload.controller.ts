import { Request, Response, NextFunction } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { UploadService } from 'src/modules/uploads/application/services/upload.service';
import { FileUpload } from 'src/modules/uploads/domain/media-storage.port';

const MAX_NAME_LENGTH = 150;

const toFileUpload = (file: Express.Multer.File): FileUpload => ({
  content: file.buffer,
  fileName: Buffer.from(file.originalname, 'latin1').toString('utf8').slice(-MAX_NAME_LENGTH),
  contentType: file.mimetype,
});

export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const upload = await this.uploadService.upload(req.file && toFileUpload(req.file), req.body?.tags);
      res.status(201).location(`/api/uploads/${upload.data.id}`).json(upload.toPublic());
    } catch (err) {
      next(err);
    }
  };

  createMany = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const files = (Array.isArray(req.files) ? req.files : []).map(toFileUpload);
      const uploads = await this.uploadService.uploadMany(files, req.body?.tags);
      res.status(201).json(uploads.map((u) => u.toPublic()));
    } catch (err) {
      next(err);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = await this.uploadService.list(readPagination(req));
      res.status(200).json(toPublicPage(page));
    } catch (err) {
      next(err);
    }
  };

  findOne = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json((await this.uploadService.get(req.params.id)).toPublic());
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json((await this.uploadService.delete(req.params.id)).toPublic());
    } catch (err) {
      next(err);
    }
  };
}
