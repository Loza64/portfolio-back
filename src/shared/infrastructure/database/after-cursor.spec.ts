import { afterCursor } from 'src/shared/infrastructure/database/after-cursor';

describe('afterCursor', () => {
  it('sigue despues del ultimo registro y desempata por id', () => {
    expect(afterCursor({ order: 1, _id: 1 }, { _id: 'b', order: 3 })).toEqual({
      $or: [{ $and: [{ order: { $gt: 3 } }] }, { $and: [{ order: 3 }, { _id: { $gt: 'b' } }] }],
    });
  });

  it('en orden descendente incluye al final los que no tienen el campo', () => {
    expect(afterCursor({ from: -1, _id: -1 }, { _id: 'b', from: '2026-01-01' })).toEqual({
      $or: [
        { $and: [{ $or: [{ from: { $lt: '2026-01-01' } }, { from: null }] }] },
        { $and: [{ from: '2026-01-01' }, { $or: [{ _id: { $lt: 'b' } }, { _id: null }] }] },
      ],
    });
  });

  it('si el ultimo no tiene el campo, solo quedan los demas sin el campo', () => {
    expect(afterCursor({ from: -1, _id: -1 }, { _id: 'b' })).toEqual({
      $or: [{ $and: [{ from: null }, { $or: [{ _id: { $lt: 'b' } }, { _id: null }] }] }],
    });
  });
});
