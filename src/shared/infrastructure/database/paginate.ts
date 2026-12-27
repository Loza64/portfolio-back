import { PaginateModel, PaginateOptions, QueryFilter } from 'mongoose';
import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { AppError } from 'src/shared/domain/app-error';

type Sort = Record<string, 1 | -1>;
type Condition = Record<string, unknown>;

const beyond = (field: string, direction: 1 | -1, value: unknown): Condition | null => {
  if (value === null) return direction === 1 ? { [field]: { $ne: null } } : null;
  return direction === 1 ? { [field]: { $gt: value } } : { $or: [{ [field]: { $lt: value } }, { [field]: null }] };
};

export const afterCursor = (sort: Sort, last: Condition): Condition => {
  const fields = Object.entries(sort);
  return {
    $or: fields.flatMap(([field, direction], i) => {
      const next = beyond(field, direction, last[field] ?? null);
      return next ? [{ $and: [...fields.slice(0, i).map(([tied]) => ({ [tied]: last[tied] ?? null })), next] }] : [];
    }),
  };
};

export const paginate = async <Stored, Loaded extends { _id: unknown }, Entity>(
  model: PaginateModel<Stored>,
  { page, pageSize, nextCursor }: PaginationQuery,
  toDomain: (doc: Loaded) => Entity,
  { filter = {}, populate, sort = { createdAt: -1, _id: -1 } }: { filter?: QueryFilter<Stored>; populate?: PaginateOptions['populate']; sort?: Sort } = {},
): Promise<PaginationResponse<Entity>> => {
  const options: PaginateOptions & { lean: true } = { limit: pageSize, sort, lean: true, leanWithId: false, ...(populate && { populate }) };
  const toResponse = (docs: Loaded[], hasNext: boolean, total: number, currentPage: number): PaginationResponse<Entity> => ({
    data: docs.map(toDomain),
    pagination: {
      total,
      page: currentPage,
      pageSize,
      nextCursor: hasNext ? String(docs[docs.length - 1]._id) : '',
      pageCount: Math.ceil(total / pageSize),
    },
  });

  if (!nextCursor) {
    const result = await model.paginate<Loaded, typeof options>(filter, { ...options, page });
    return toResponse(result.docs, result.hasNextPage, result.totalDocs, page);
  }

  const last = await model.findById(nextCursor).select(Object.keys(sort)).lean<Condition>();
  if (!last) throw new AppError('invalid', 'nextCursor ya no existe. Vuelve a pedir la lista desde el inicio.');

  const [result, total] = await Promise.all([
    model.paginate<Loaded, typeof options>({ $and: [filter, afterCursor(sort, last)] }, options),
    model.countDocuments(filter),
  ]);
  const seen = total - result.totalDocs;
  return toResponse(result.docs, result.hasNextPage, total, Math.floor(seen / pageSize) + 1);
};
