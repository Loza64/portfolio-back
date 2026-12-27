import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { LocalizedText, toLocalizedText } from 'src/shared/domain/localized-text';
import { Service } from 'src/modules/services/domain/service.entity';
import { ServiceChanges, ServiceRepository } from 'src/modules/services/domain/service.repository';
import { ServiceModel, ServiceDocument } from 'src/modules/services/infrastructure/persistence/service.schema';

const toDomain = (doc: ServiceDocument): Service =>
  new Service(
    String(doc._id),
    toLocalizedText(doc.name),
    doc.description ? toLocalizedText(doc.description) : null,
    doc.icon,
    doc.createdAt,
  );

export class MongoServiceRepository implements ServiceRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Service>> {
    return paginate(ServiceModel, query, toDomain);
  }

  async findById(id: string): Promise<Service | null> {
    const doc = await ServiceModel.findById(id).lean<ServiceDocument>();
    return doc ? toDomain(doc) : null;
  }

  async existsByName(name: LocalizedText): Promise<boolean> {
    const doc = await ServiceModel.exists({ 'name.es': name.es });
    return !!doc;
  }

  async save(service: Service): Promise<Service> {
    const doc = await ServiceModel.create({
      name: service.name,
      description: service.description,
      icon: service.icon,
      createdAt: service.createdAt,
    });

    return toDomain(doc.toObject());
  }

  async update(id: string, changes: ServiceChanges): Promise<Service | null> {
    const doc = await ServiceModel.findByIdAndUpdate(
      id,
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    ).lean<ServiceDocument>();
    return doc ? toDomain(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await ServiceModel.findByIdAndDelete(id)) !== null;
  }
}
