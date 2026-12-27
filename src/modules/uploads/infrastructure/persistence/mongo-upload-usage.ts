import mongoose, { SchemaType, Types } from 'mongoose';
import { UploadUsage } from 'src/modules/uploads/domain/upload-usage.port';
import { UPLOAD_MODEL, UploadModel } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

export class MongoUploadUsage implements UploadUsage {
  async isInUse(uploadId: string): Promise<boolean> {
    for (const { model, path } of this.references()) {
      if (await mongoose.model(model).exists({ [path]: new Types.ObjectId(uploadId) })) return true;
    }
    return false;
  }

  async findOrphanIds(olderThan: Date): Promise<string[]> {
    const used: Types.ObjectId[] = [];
    for (const { model, path } of this.references()) {
      used.push(...((await mongoose.model(model).distinct(path)) as Types.ObjectId[]));
    }

    const orphans = await UploadModel.find({ createdAt: { $lt: olderThan }, _id: { $nin: used } })
      .select('_id')
      .sort({ _id: 1 })
      .lean<{ _id: Types.ObjectId }[]>();
    return orphans.map(({ _id }) => String(_id));
  }

  references(): { model: string; path: string }[] {
    const found: { model: string; path: string }[] = [];
    for (const name of mongoose.modelNames()) {
      mongoose.model(name).schema.eachPath((path, type) => {
        const item = (type as SchemaType & { embeddedSchemaType?: SchemaType }).embeddedSchemaType;
        if (type.options.ref === UPLOAD_MODEL || item?.options?.ref === UPLOAD_MODEL) {
          found.push({ model: name, path });
        }
      });
    }
    return found;
  }
}
