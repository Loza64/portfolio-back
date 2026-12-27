export interface PaginationQuery {
  page: number;
  pageSize: number;
  nextCursor?: string;
}

export interface Pagination {
  total: number;
  page: number;
  pageSize: number;
  nextCursor: string;
  pageCount: number;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: Pagination;
}
