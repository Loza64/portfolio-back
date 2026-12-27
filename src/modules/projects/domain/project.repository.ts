import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { Project } from 'src/modules/projects/domain/project.entity';

export type ProjectChanges = Partial<Pick<Project, 'title' | 'description' | 'links' | 'from' | 'to' | 'image' | 'experience'>>;

export interface ProjectRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<Project>>;
  findById(id: string): Promise<Project | null>;
  existsByTitle(title: string): Promise<boolean>;
  save(project: Project): Promise<Project>;
  update(id: string, changes: ProjectChanges): Promise<Project | null>;
  delete(id: string): Promise<boolean>;
}

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');
