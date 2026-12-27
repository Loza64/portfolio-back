import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import mongoose from 'mongoose';
import { AppError } from 'src/shared/errors/AppError';
import { defaultMessage, ErrorMessage, toFieldMessages } from 'src/shared/errors/error-message';
import { errorLog } from 'src/shared/logger/logger';
import { env } from 'src/shared/config/env';

const MULTER_MESSAGES: Partial<Record<MulterError['code'], [number, string]>> = {
  LIMIT_FILE_SIZE: [413, 'La imagen supera el tamaño máximo permitido.'],
  LIMIT_FILE_COUNT: [400, 'Demasiadas imágenes en una sola solicitud.'],
  LIMIT_UNEXPECTED_FILE: [400, "Campo de archivo inesperado o demasiadas imágenes: usa 'file' (una) o 'files' (varias)."],
};

const isAppErrorList = (err: unknown): err is AggregateError & { errors: AppError[] } =>
  err instanceof AggregateError && err.errors.length > 0 && err.errors.every((e) => e instanceof AppError);

const toClientError = (err: unknown): [number, ErrorMessage] | null => {
  if (err instanceof AppError) return [err.statusCode, err.message];
  if (isAppErrorList(err)) return [err.errors[0].statusCode, err.errors.map((e) => e.message)];
  if (err instanceof MulterError) return MULTER_MESSAGES[err.code] ?? [400, defaultMessage(400)];
  if (err instanceof mongoose.Error.CastError) return [400, `Valor inválido para ${err.path}.`];
  if (err instanceof mongoose.Error.ValidationError) {
    return [400, toFieldMessages(Object.fromEntries(Object.keys(err.errors).map((field) => [field, ['Valor inválido.']])))];
  }
  if ((err as { code?: unknown })?.code === 11000) return [409, 'Ya existe un registro con ese valor.'];

  const { status, expose } = (err ?? {}) as { status?: number; expose?: boolean };
  if (expose && status && status >= 400 && status < 500) return [status, defaultMessage(status)];
  return null;
};

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction): void =>
  next(new AppError(defaultMessage(404), 404));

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
