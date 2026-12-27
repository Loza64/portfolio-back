import { AppError } from 'src/shared/errors/AppError';
import { AboutRepository } from 'src/modules/about/domain/about.repository';

export class DeleteAboutUseCase {
  constructor(private readonly aboutRepository: AboutRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.aboutRepository.delete(id))) throw new AppError('Registro de about no encontrado', 404);
  }
}
