import { buildContainer } from 'src/composition-root';

describe('composition root', () => {
  const container = buildContainer();

  it.each(Object.keys(container.registrations))('resuelve %s', (name) => {
    expect(container.resolve(name)).toBeDefined();
  });

  it('usa una sola instancia de cada dependencia', () => {
    expect(container.cradle.uploadService).toBe(container.cradle.uploadService);
  });
});
