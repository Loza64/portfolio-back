import { AppError } from 'src/shared/errors/AppError';
import { AboutRepository } from 'src/modules/about/domain/about.repository';
import { ProjectExperience } from 'src/modules/projects/domain/project.entity';

export const findExperience = async (aboutRepository: AboutRepository, id: string): Promise<ProjectExperience> => {
  const about = await aboutRepository.findById(id);
  if (!about) throw new AppError(`No existe la experiencia con id ${id}.`, 404);
  return { id: about.id, title: about.title };
};
