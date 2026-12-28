import { AppError } from 'src/shared/domain/app-error';
import { ProjectTechnology } from 'src/modules/projects/domain/project.entity';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

export const findTechnologies = async (
  technicalSkillRepository: TechnicalSkillRepository,
  refs: { id: string }[],
): Promise<ProjectTechnology[]> => {
  if (refs.length === 0) return [];

  const skills = await technicalSkillRepository.findByIds(refs.map(({ id }) => id));
  const byId = new Map(skills.map((skill) => [skill.id, skill]));

  return refs.map(({ id }) => {
    const skill = byId.get(id);
    if (!skill) throw new AppError('notFound', `No existe la habilidad con id ${id}.`);
    return { id: skill.id, name: skill.name, image: skill.image };
  });
};
