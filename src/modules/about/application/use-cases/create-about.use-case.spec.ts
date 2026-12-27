import { CreateAboutUseCase } from 'src/modules/about/application/use-cases/create-about.use-case';
import { AboutRepository } from 'src/modules/about/domain/about.repository';
import { About } from 'src/modules/about/domain/about.entity';

describe('CreateAboutUseCase', () => {
  const input = {
    title: { es: 'Desarrollador', en: 'Developer' },
    description: { es: 'Descripcion de prueba.', en: 'Test description.' },
    from: '2024-01-01',
  };

  const buildRepo = (): jest.Mocked<AboutRepository> => ({
    findAll: jest.fn(),
    findById: jest.fn(),
    existsByTitle: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  });

  it('crea un about cuando el titulo no existe', async () => {
    const repo = buildRepo();
    repo.existsByTitle.mockResolvedValue(false);
    repo.save.mockImplementation((about) => Promise.resolve(about));

    const useCase = new CreateAboutUseCase(repo);
    const result = await useCase.execute(input);

    expect(result).toBeInstanceOf(About);
    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(result.to).toBeNull();
    expect(result.icon).toBe('briefcase-business');
  });

  it('rechaza con 409 cuando el titulo ya existe', async () => {
    const repo = buildRepo();
    repo.existsByTitle.mockResolvedValue(true);

    const useCase = new CreateAboutUseCase(repo);

    await expect(useCase.execute(input)).rejects.toMatchObject({ kind: 'conflict' });
  });

  it('rechaza con 400 una fecha final anterior a la inicial', async () => {
    const useCase = new CreateAboutUseCase(buildRepo());

    await expect(useCase.execute({ ...input, to: '2023-12-01' })).rejects.toMatchObject({ kind: 'invalid' });
  });
});
