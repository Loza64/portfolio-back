import { AppError } from 'src/shared/domain/app-error';
import { ProjectRepository } from 'src/modules/projects/domain/project.repository';

export class DeleteProjectUseCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.projectRepository.delete(id))) throw new AppError('notFound', 'Proyecto no encontrado');
  }
}
