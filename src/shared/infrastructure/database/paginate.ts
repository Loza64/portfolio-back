import { PaginateModel, PaginateOptions, QueryFilter } from 'mongoose';
import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';

export const paginate = async <Document, Entity>(
  model: PaginateModel<Document>,
  { page, pageSize }: PaginationQuery,
  toDomain: (doc: Document) => Entity,
  { filter = {}, populate, sort = { createdAt: -1, _id: -1 } }: { filter?: QueryFilter<Document>; populate?: PaginateOptions['populate']; sort?: Record<string, 1 | -1> } = {},
): Promise<PaginationResponse<Entity>> => {
  const result = await model.paginate(filter, {
    page,
    limit: pageSize,
    sort,
    lean: true,
    leanWithId: false,
    ...(populate && { populate }),
  });

  return {
    data: (result.docs as Document[]).map(toDomain),
    pagination: {
      total: result.totalDocs,
      page,
      pageSize,
      nextCursor: result.nextPage ? String(result.nextPage) : '',
      pageCount: Math.ceil(result.totalDocs / pageSize),
    },
  };
};
