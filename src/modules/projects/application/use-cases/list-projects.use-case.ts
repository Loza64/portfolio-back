import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { Project } from 'src/modules/projects/domain/project.entity';
import { ProjectRepository } from 'src/modules/projects/domain/project.repository';

export class ListProjectsUseCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  execute(query: PaginationQuery): Promise<PaginationResponse<Project>> {
    return this.projectRepository.findAll(query);
  }
}
