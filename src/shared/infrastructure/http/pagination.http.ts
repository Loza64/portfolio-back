import { isMongoId } from 'class-validator';
import { Request } from 'express';
import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { AppError } from 'src/shared/domain/app-error';

const DEFAULT_PAGE_SIZE = 30;
const MAX_PAGE_SIZE = 200;

const toPositiveInt = (value: unknown, fallback: number): number => {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
};

const readCursor = (value: unknown): string | undefined => {
  if (!value) return undefined;
  if (typeof value !== 'string' || !isMongoId(value)) {
    throw new AppError('invalid', 'nextCursor debe ser el que devolvió la página anterior.');
  }
  return value;
};

export const readPagination = (req: Request): PaginationQuery => ({
  page: toPositiveInt(req.query.page, 1),
  pageSize: Math.min(toPositiveInt(req.query.pageSize, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE),
  nextCursor: readCursor(req.query.nextCursor),
});

export const toPublicPage = <T>({ data, pagination }: PaginationResponse<{ toPublic(): T }>): PaginationResponse<T> => ({
  data: data.map((item) => item.toPublic()),
  pagination,
});
