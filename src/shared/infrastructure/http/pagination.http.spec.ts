import { Request } from 'express';
import { readPagination } from 'src/shared/infrastructure/http/pagination.http';

describe('readPagination', () => {
  const read = (query: Record<string, unknown>) => readPagination({ query } as unknown as Request);
  const id = '665f1c2ab7e4d3a1c0f9e812';

  it('usa valores por defecto y sin cursor', () => {
    expect(read({})).toEqual({ page: 1, pageSize: 30, nextCursor: undefined });
    expect(read({ nextCursor: '' }).nextCursor).toBeUndefined();
  });

  it('lee el id de nextCursor', () => {
    expect(read({ nextCursor: id, pageSize: '12' })).toEqual({ page: 1, pageSize: 12, nextCursor: id });
  });

  it.each(['2', 'abc', [id, id]])('rechaza %j como cursor', (nextCursor) => {
    expect(() => read({ nextCursor })).toThrow('nextCursor debe ser');
  });
});
