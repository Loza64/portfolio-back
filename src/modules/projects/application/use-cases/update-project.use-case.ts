import { AppError } from 'src/shared/domain/app-error';
import { ensureValidPeriod } from 'src/shared/domain/period';
import { AboutRepository } from 'src/modules/about/domain/about.repository';
import { findExperience } from 'src/modules/projects/application/helpers/find-experience';
import { findTechnologies } from 'src/modules/projects/application/helpers/find-technologies';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';
import { UploadService } from 'src/modules/uploads/application/services/upload.service';
import { Project } from 'src/modules/projects/domain/project.entity';
import { ProjectRepository } from 'src/modules/projects/domain/project.repository';
import { UpdateProjectDto } from 'src/modules/projects/application/dto/update-project.dto';

export class UpdateProjectUseCase {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly uploadService: UploadService,
    private readonly aboutRepository: AboutRepository,
    private readonly technicalSkillRepository: TechnicalSkillRepository,
  ) {}

  async execute(id: string, input: UpdateProjectDto): Promise<Project> {
    const current = await this.projectRepository.findById(id);
    if (!current) throw new AppError('notFound', 'Proyecto no encontrado');

    ensureValidPeriod(input.from ?? current.from, input.to === undefined ? current.to : input.to);

    const { image, experience, technologies, ...changes } = input;
    const project = await this.projectRepository.update(id, {
      ...changes,
      ...(image && { image: await this.uploadService.getForAttach(image.id) }),
      ...(technologies && { technologies: await findTechnologies(this.technicalSkillRepository, technologies) }),
      ...(experience !== undefined && {
        experience: experience && (await findExperience(this.aboutRepository, experience.id)),
      }),
    });
    if (!project) throw new AppError('notFound', 'Proyecto no encontrado');
    return project;
  }
}
