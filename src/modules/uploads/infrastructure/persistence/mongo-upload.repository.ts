import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { NewUpload, Upload } from 'src/modules/uploads/domain/upload.entity';
import { UploadRepository } from 'src/modules/uploads/domain/upload.repository';
import { UploadDocument, UploadModel } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

export const toUpload = (doc: UploadDocument): Upload => {
  const { _id, ...data } = doc;
  return new Upload({ ...data, id: String(_id) });
};

export class MongoUploadRepository implements UploadRepository {
  async save(upload: NewUpload): Promise<Upload> {
    const doc = await UploadModel.create(upload);
    return toUpload(doc.toObject());
  }

  async findById(id: string): Promise<Upload | null> {
    const doc = await UploadModel.findOne({ _id: id, deletedAt: null }).lean<UploadDocument>();
    return doc ? toUpload(doc) : null;
  }

  async findByPublicId(publicId: string): Promise<Upload | null> {
    const doc = await UploadModel.findOne({ publicId, deletedAt: null }).lean<UploadDocument>();
    return doc ? toUpload(doc) : null;
  }

  findAll(query: PaginationQuery): Promise<PaginationResponse<Upload>> {
    return paginate(UploadModel, query, toUpload, { filter: { deletedAt: null } });
  }

  async markDeleted(id: string): Promise<Upload | null> {
    const doc = await UploadModel.findByIdAndUpdate(
      id,
      { $set: { deletedAt: new Date() } },
      { returnDocument: 'after' },
    ).lean<UploadDocument>();
    return doc ? toUpload(doc) : null;
  }

  async unmarkDeleted(id: string): Promise<void> {
    await UploadModel.updateOne({ _id: id }, { $set: { deletedAt: null } });
  }

  async remove(id: string): Promise<void> {
    await UploadModel.deleteOne({ _id: id });
  }
}
