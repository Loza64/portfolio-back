import { AppError } from 'src/shared/domain/app-error';
import { ensureValidPeriod } from 'src/shared/domain/period';
import { AboutRepository } from 'src/modules/about/domain/about.repository';
import { findExperience } from 'src/modules/projects/application/helpers/find-experience';
import { UploadService } from 'src/modules/uploads/application/services/upload.service';
import { Project } from 'src/modules/projects/domain/project.entity';
import { ProjectRepository } from 'src/modules/projects/domain/project.repository';
import { CreateProjectDto } from 'src/modules/projects/application/dto/create-project.dto';

export class CreateProjectUseCase {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly uploadService: UploadService,
    private readonly aboutRepository: AboutRepository,
  ) {}

  async execute(input: CreateProjectDto): Promise<Project> {
    const to = input.to || null;
    ensureValidPeriod(input.from, to);

    const alreadyExists = await this.projectRepository.existsByTitle(input.title);
    if (alreadyExists) {
      throw new AppError('conflict', 'Ya existe un proyecto con ese titulo');
    }

    const experience = input.experience ? await findExperience(this.aboutRepository, input.experience.id) : null;
    const image = await this.uploadService.getForAttach(input.image.id);

    const project = new Project(
      crypto.randomUUID(),
      input.title,
      input.description,
      image,
      { github: input.links.github ?? null, app: input.links.app ?? null },
      input.from,
      to,
      experience,
    );

    return this.projectRepository.save(project);
  }
}
