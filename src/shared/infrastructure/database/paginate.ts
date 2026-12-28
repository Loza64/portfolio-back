import { PaginateModel, PaginateOptions, QueryFilter } from 'mongoose';
import { AppError } from 'src/shared/domain/app-error';
import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { afterCursor, Condition, Sort } from 'src/shared/infrastructure/database/after-cursor';

interface ListOptions<Stored> {
  filter?: QueryFilter<Stored>;
  populate?: PaginateOptions['populate'];
  sort?: Sort;
}

const NEWEST_FIRST: Sort = { createdAt: -1, _id: -1 };

const findLast = async <Stored>(model: PaginateModel<Stored>, id: string, sort: Sort): Promise<Condition> => {
  const last = await model.findById(id).select(Object.keys(sort)).lean<Condition>();
  if (!last) throw new AppError('invalid', 'nextCursor ya no existe. Vuelve a pedir la lista desde el inicio.');
  return last;
};

export const paginate = async <Stored, Loaded extends { _id: unknown }, Entity>(
  model: PaginateModel<Stored>,
  { page, pageSize, nextCursor }: PaginationQuery,
  toDomain: (doc: Loaded) => Entity,
  { filter = {}, populate, sort = NEWEST_FIRST }: ListOptions<Stored> = {},
): Promise<PaginationResponse<Entity>> => {
  const last = nextCursor ? await findLast(model, nextCursor, sort) : null;
  const query = last ? { $and: [filter, afterCursor(sort, last)] } : filter;
  const options: PaginateOptions & { lean: true } = {
    page: last ? 1 : page,
    limit: pageSize,
    sort,
    lean: true,
    leanWithId: false,
    ...(populate && { populate }),
  };

  const [{ docs, totalDocs, hasNextPage }, count] = await Promise.all([
    model.paginate<Loaded, typeof options>(query, options),
    last && model.countDocuments(filter),
  ]);
  const total = count ?? totalDocs;

  return {
    data: docs.map(toDomain),
    pagination: {
      total,
      page: last ? Math.floor((total - totalDocs) / pageSize) + 1 : page,
      pageSize,
      nextCursor: hasNextPage ? String(docs[docs.length - 1]._id) : '',
      pageCount: Math.ceil(total / pageSize),
    },
  };
};
