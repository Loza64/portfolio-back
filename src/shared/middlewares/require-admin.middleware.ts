import { createHash, timingSafeEqual } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from 'src/shared/config/env';
import { AppError } from 'src/shared/errors/AppError';

const hash = (value: string): Buffer => createHash('sha256').update(value).digest();

export const requireAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (!env.ADMIN_API_KEY) {
    return next(new AppError('La administración está deshabilitada: falta configurar ADMIN_API_KEY.', 503));
  }

  const key = req.get('x-api-key');
  if (!key) return next(new AppError('Debes enviar la cabecera X-API-Key.', 401));
  if (!timingSafeEqual(hash(key), hash(env.ADMIN_API_KEY))) {
    return next(new AppError('La clave de administrador no es válida.', 401));
  }
  next();
};
