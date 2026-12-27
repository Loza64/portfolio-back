import { createHash, timingSafeEqual } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from 'src/shared/config/env';
import { AppError } from 'src/shared/domain/app-error';

const hash = (value: string): Buffer => createHash('sha256').update(value).digest();

export const requireAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (!env.ADMIN_API_KEY) {
    return next(new AppError('unavailable', 'La administración está deshabilitada: falta configurar ADMIN_API_KEY.'));
  }

  const key = req.get('x-api-key');
  if (!key) return next(new AppError('unauthorized', 'Debes enviar la cabecera X-API-Key.'));
  if (!timingSafeEqual(hash(key), hash(env.ADMIN_API_KEY))) {
    return next(new AppError('unauthorized', 'La clave de administrador no es válida.'));
  }
  next();
};
