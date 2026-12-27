import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { LocalizedText, toLocalizedText } from 'src/shared/domain/localized-text';
import { About, DEFAULT_ABOUT_ICON } from 'src/modules/about/domain/about.entity';
import { AboutChanges, AboutRepository } from 'src/modules/about/domain/about.repository';
import { AboutModel, AboutDocument } from 'src/modules/about/infrastructure/persistence/about.schema';

type StoredAbout = AboutDocument & { date?: string };

const toDomain = (doc: StoredAbout): About =>
  new About(
    String(doc._id),
    toLocalizedText(doc.title),
    toLocalizedText(doc.description),
    doc.icon ?? DEFAULT_ABOUT_ICON,
    doc.from ?? doc.date ?? '',
    doc.to ?? null,
    doc.createdAt,
  );

export class MongoAboutRepository implements AboutRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<About>> {
    return paginate(AboutModel, query, toDomain, { sort: { from: -1, _id: -1 } });
  }

  async findById(id: string): Promise<About | null> {
    const doc = await AboutModel.findById(id).lean<StoredAbout>();
    return doc ? toDomain(doc) : null;
  }

  async existsByTitle(title: LocalizedText): Promise<boolean> {
    return (await AboutModel.exists({ 'title.es': title.es })) !== null;
  }

  async save(about: About): Promise<About> {
    const doc = await AboutModel.create({
      title: about.title,
      description: about.description,
      icon: about.icon,
      from: about.from,
      to: about.to,
      createdAt: about.createdAt,
    });

    return toDomain(doc.toObject());
  }

  async update(id: string, changes: AboutChanges): Promise<About | null> {
    const doc = await AboutModel.findByIdAndUpdate(
      id,
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    ).lean<StoredAbout>();
    return doc ? toDomain(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await AboutModel.findByIdAndDelete(id)) !== null;
  }
}
