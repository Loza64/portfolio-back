import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import mongoose from 'mongoose';
import { AppError, ErrorKind } from 'src/shared/domain/app-error';
import { defaultMessage, ErrorMessage, toFieldMessages } from 'src/shared/errors/error-message';
import { errorLog } from 'src/shared/logger/logger';
import { toRecord } from 'src/shared/utils/to-record.util';
import { env } from 'src/shared/config/env';

const STATUS: Record<ErrorKind, number> = {
  invalid: 400,
  unauthorized: 401,
  notFound: 404,
  conflict: 409,
  unavailable: 503,
};

const MULTER_MESSAGES: Partial<Record<MulterError['code'], [number, string]>> = {
  LIMIT_FILE_SIZE: [413, 'La imagen supera el tamaño máximo permitido.'],
  LIMIT_FILE_COUNT: [400, 'Demasiadas imágenes en una sola solicitud.'],
  LIMIT_UNEXPECTED_FILE: [400, "Campo de archivo inesperado o demasiadas imágenes: usa 'file' (una) o 'files' (varias)."],
};

const appErrorsOf = (err: unknown): AppError[] => {
  const errors: unknown[] = err instanceof AggregateError ? err.errors : [];
  const known = errors.filter((e) => e instanceof AppError);
  return known.length === errors.length ? known : [];
};

const toClientError = (err: unknown): [number, ErrorMessage] | null => {
  if (err instanceof AppError) return [STATUS[err.kind], err.message];

  const [first, ...rest] = appErrorsOf(err);
  if (first) return [STATUS[first.kind], [first, ...rest].map((e) => e.message)];
  if (err instanceof MulterError) return MULTER_MESSAGES[err.code] ?? [400, defaultMessage(400)];
  if (err instanceof mongoose.Error.CastError) return [400, `Valor inválido para ${err.path}.`];
  if (err instanceof mongoose.Error.ValidationError) {
    return [400, toFieldMessages(Object.fromEntries(Object.keys(err.errors).map((field) => [field, ['Valor inválido.']])))];
  }

  const { code, status, expose } = toRecord(err);
  if (code === 11000) return [409, 'Ya existe un registro con ese valor.'];
  if (expose && typeof status === 'number' && status >= 400 && status < 500) return [status, defaultMessage(status)];
  return null;
};

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction): void =>
  next(new AppError('notFound', defaultMessage(404)));

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const known = toClientError(err);
  if (known) {
    const [status, message] = known;
    errorLog('Operational error: %o', message);
    res.status(status).json({ status, message });
    return;
  }

  errorLog('Unexpected error: %O', err);

  res.status(500).json({
    status: 500,
    message: defaultMessage(500),
    ...(env.isDev && err instanceof Error && { detail: { type: err.name, message: err.message, stack: err.stack } }),
  });
};
