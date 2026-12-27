import { AppError } from 'src/shared/domain/app-error';
import { About } from 'src/modules/about/domain/about.entity';
import { AboutRepository } from 'src/modules/about/domain/about.repository';

export class GetAboutUseCase {
  constructor(private readonly aboutRepository: AboutRepository) {}

  async execute(id: string): Promise<About> {
    const about = await this.aboutRepository.findById(id);

    if (!about) {
      throw new AppError('notFound', 'Registro de about no encontrado');
    }

    return about;
  }
}
