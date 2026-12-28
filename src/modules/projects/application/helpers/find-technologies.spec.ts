import { findTechnologies } from 'src/modules/projects/application/helpers/find-technologies';
import { TechnicalSkill } from 'src/modules/skills-technical/domain/technical-skill.entity';
import { TechnicalSkillRepository } from 'src/modules/skills-technical/domain/technical-skill.repository';

describe('findTechnologies', () => {
  const skills = [new TechnicalSkill('a', 'React', null, null), new TechnicalSkill('b', 'Strapi', null, null)];
  const repository: jest.Mocked<TechnicalSkillRepository> = {
    findAll: jest.fn(),
    findById: jest.fn(async (id) => skills.find((skill) => skill.id === id) ?? null),
    existsByName: jest.fn(),
    existsByCategory: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  it('conserva el orden en que se enviaron', async () => {
    const found = await findTechnologies(repository, [{ id: 'b' }, { id: 'a' }]);
    expect(found.map(({ name }) => name)).toEqual(['Strapi', 'React']);
  });

  it('avisa si una habilidad no existe', async () => {
    await expect(findTechnologies(repository, [{ id: 'a' }, { id: 'z' }])).rejects.toMatchObject({ kind: 'notFound' });
  });
});
