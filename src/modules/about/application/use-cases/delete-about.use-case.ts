import { AppError } from 'src/shared/domain/app-error';
import { AboutRepository } from 'src/modules/about/domain/about.repository';

export class DeleteAboutUseCase {
  constructor(private readonly aboutRepository: AboutRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.aboutRepository.delete(id))) throw new AppError('notFound', 'Registro de about no encontrado');
  }
}
