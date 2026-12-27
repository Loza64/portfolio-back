import { AppError } from 'src/shared/domain/app-error';
import { ensureValidPeriod } from 'src/shared/domain/period';
import { About } from 'src/modules/about/domain/about.entity';
import { AboutRepository } from 'src/modules/about/domain/about.repository';
import { UpdateAboutDto } from 'src/modules/about/application/dto/update-about.dto';

export class UpdateAboutUseCase {
  constructor(private readonly aboutRepository: AboutRepository) {}

  async execute(id: string, input: UpdateAboutDto): Promise<About> {
    const current = await this.aboutRepository.findById(id);
    if (!current) throw new AppError('notFound', 'Registro de about no encontrado');

    ensureValidPeriod(input.from ?? current.from, input.to === undefined ? current.to : input.to);

    const about = await this.aboutRepository.update(id, input);
    if (!about) throw new AppError('notFound', 'Registro de about no encontrado');
    return about;
  }
}
