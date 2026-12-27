import { Request } from 'express';
import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';

const DEFAULT_PAGE_SIZE = 30;
const MAX_PAGE_SIZE = 200;

const toPositiveInt = (value: unknown, fallback: number): number => {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
};

export const readPagination = (req: Request): PaginationQuery => ({
  page: toPositiveInt(req.query.page, 1),
  pageSize: Math.min(toPositiveInt(req.query.pageSize, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE),
});

export const toPublicPage = <T>({ data, pagination }: PaginationResponse<{ toPublic(): T }>): PaginationResponse<T> => ({
  data: data.map((item) => item.toPublic()),
  pagination,
});
