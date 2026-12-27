import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { LocalizedText, toLocalizedText } from 'src/shared/domain/localized-text';
import { Project } from 'src/modules/projects/domain/project.entity';
import { ProjectChanges, ProjectRepository } from 'src/modules/projects/domain/project.repository';
import { ProjectModel, ProjectDocument } from 'src/modules/projects/infrastructure/persistence/project.schema';
import { Upload } from 'src/modules/uploads/domain/upload.entity';
import { toUpload } from 'src/modules/uploads/infrastructure/persistence/mongo-upload.repository';
import { UploadDocument } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

type Populated = Omit<ProjectDocument, 'imageId' | 'experienceId'> & {
  imageId?: UploadDocument | null;
  experienceId?: { _id: unknown; title: LocalizedText | string } | null;
};

const RELATIONS = [{ path: 'imageId' }, { path: 'experienceId', select: 'title' }];

const toImage = (doc: Populated): Upload | null => {
  if (doc.imageId) return toUpload(doc.imageId);
  return doc.image?.url ? Upload.fromLegacy(doc.image, doc.createdAt) : null;
};

const toDomain = (doc: Populated): Project =>
  new Project(
    String(doc._id),
    doc.title,
    toLocalizedText(doc.description),
    toImage(doc),
    { github: doc.links?.github ?? null, app: doc.links?.app ?? null },
    doc.from ?? '',
    doc.to ?? null,
    doc.experienceId ? { id: String(doc.experienceId._id), title: toLocalizedText(doc.experienceId.title) } : null,
    doc.createdAt,
  );

export class MongoProjectRepository implements ProjectRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Project>> {
    return paginate(ProjectModel, query, (doc) => toDomain(doc as unknown as Populated), { populate: RELATIONS });
  }

  async findById(id: string): Promise<Project | null> {
    const doc = await ProjectModel.findById(id).populate(RELATIONS).lean<Populated>();
    return doc ? toDomain(doc) : null;
  }

  async existsByTitle(title: string): Promise<boolean> {
    const doc = await ProjectModel.exists({ title });
    return !!doc;
  }

  async save(project: Project): Promise<Project> {
    const doc = await ProjectModel.create({
      title: project.title,
      description: project.description,
      imageId: project.image?.data.id,
      links: project.links,
      from: project.from,
      to: project.to,
      experienceId: project.experience?.id ?? null,
      createdAt: project.createdAt,
    });

    return new Project(
      String(doc._id),
      project.title,
      project.description,
      project.image,
      project.links,
      project.from,
      project.to,
      project.experience,
      doc.createdAt,
    );
  }

  async update(id: string, { image, links, experience, ...rest }: ProjectChanges): Promise<Project | null> {
    const changes = {
      ...rest,
      'links.github': links?.github,
      'links.app': links?.app,
      ...(experience !== undefined && { experienceId: experience?.id ?? null }),
    };
    const doc = await ProjectModel.findByIdAndUpdate(
      id,
      image ? { $set: { ...changes, imageId: image.data.id }, $unset: { image: 1 } } : { $set: changes },
      { returnDocument: 'after', runValidators: true },
    )
      .populate(RELATIONS)
      .lean<Populated>();
    return doc ? toDomain(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    return (await ProjectModel.findByIdAndDelete(id)) !== null;
  }
}
