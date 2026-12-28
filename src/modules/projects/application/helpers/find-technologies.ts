import { AppError } from 'src/shared/domain/app-error';
import { ProjectTechnology } from 'src/modules/projects/domain/project.entity';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

export const findTechnologies = (
  technicalSkillRepository: TechnicalSkillRepository,
  refs: { id: string }[],
): Promise<ProjectTechnology[]> =>
  Promise.all(
    refs.map(async ({ id }) => {
      const skill = await technicalSkillRepository.findById(id);
      if (!skill) throw new AppError('notFound', `No existe la habilidad con id ${id}.`);
      return { id: skill.id, name: skill.name, image: skill.image };
    }),
  );
