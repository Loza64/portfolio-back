import { AppError } from 'src/shared/domain/app-error';
import { ensureValidPeriod } from 'src/shared/domain/period';
import { About, DEFAULT_ABOUT_ICON } from 'src/modules/about/domain/about.entity';
import { AboutRepository } from 'src/modules/about/domain/about.repository';
import { CreateAboutDto } from 'src/modules/about/application/dto/create-about.dto';

export class CreateAboutUseCase {
  constructor(private readonly aboutRepository: AboutRepository) {}

  async execute(input: CreateAboutDto): Promise<About> {
    const to = input.to || null;
    ensureValidPeriod(input.from, to);

    const alreadyExists = await this.aboutRepository.existsByTitle(input.title);

    if (alreadyExists) {
      throw new AppError('conflict', 'Ya existe un registro de about con ese titulo');
    }

    const about = new About(
      crypto.randomUUID(),
      input.title,
      input.description,
      input.icon ?? DEFAULT_ABOUT_ICON,
      input.from,
      to,
    );

    return this.aboutRepository.save(about);
  }
}
