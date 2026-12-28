import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { paginate } from 'src/shared/infrastructure/database/paginate';
import { LocalizedText, toLocalizedText } from 'src/shared/domain/localized-text';
import { Project } from 'src/modules/projects/domain/project.entity';
import { ProjectChanges, ProjectRepository } from 'src/modules/projects/domain/project.repository';
import { ProjectModel, ProjectDocument } from 'src/modules/projects/infrastructure/persistence/project.schema';
import { TechnicalSkillDocument } from 'src/modules/skills-technical/infrastructure/persistence/technical-skill.schema';
import { toUpload } from 'src/modules/uploads/infrastructure/persistence/upload.mapper';
import { UploadDocument } from 'src/modules/uploads/infrastructure/persistence/upload.schema';

type PopulatedTechnology = Pick<TechnicalSkillDocument, '_id' | 'name'> & { imageId?: UploadDocument | null };

type Populated = Omit<ProjectDocument, 'imageId' | 'experienceId' | 'technologyIds'> & {
  imageId?: UploadDocument | null;
  experienceId?: { _id: unknown; title: LocalizedText | string } | null;
  technologyIds?: PopulatedTechnology[];
};

const RELATIONS = [
  { path: 'imageId' },
  { path: 'experienceId', select: 'title' },
  { path: 'technologyIds', select: 'name imageId', populate: { path: 'imageId' } },
];

const toDomain = (doc: Populated): Project =>
  new Project(
    String(doc._id),
    doc.title,
    toLocalizedText(doc.description),
    doc.imageId ? toUpload(doc.imageId) : null,
    { github: doc.links?.github ?? null, app: doc.links?.app ?? null },
    doc.from ?? '',
    doc.to ?? null,
    doc.experienceId ? { id: String(doc.experienceId._id), title: toLocalizedText(doc.experienceId.title) } : null,
    (doc.technologyIds ?? []).map(({ _id, name, imageId }) => ({
      id: String(_id),
      name,
      image: imageId ? toUpload(imageId) : null,
    })),
    doc.createdAt,
  );

export class MongoProjectRepository implements ProjectRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Project>> {
    return paginate(ProjectModel, query, toDomain, { populate: RELATIONS });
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
      technologyIds: project.technologies.map(({ id }) => id),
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
      project.technologies,
      doc.createdAt,
    );
  }

  async update(id: string, { image, links, experience, technologies, ...rest }: ProjectChanges): Promise<Project | null> {
    const changes = {
      ...rest,
      ...(image && { imageId: image.data.id }),
      'links.github': links?.github,
      'links.app': links?.app,
      ...(experience !== undefined && { experienceId: experience?.id ?? null }),
      ...(technologies && { technologyIds: technologies.map((technology) => technology.id) }),
    };
    const doc = await ProjectModel.findByIdAndUpdate(
      id,
      { $set: changes },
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
