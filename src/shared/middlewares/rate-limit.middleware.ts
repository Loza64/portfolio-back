import { rateLimit } from 'express-rate-limit';

const perMinute = (limit: number, message: string) =>
  rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ status: 429, message });
    },
  });

export const uploadsLimiter = perMinute(20, 'Demasiadas subidas. Intenta de nuevo en un minuto.');
export const messagesLimiter = perMinute(10, 'Demasiados mensajes. Intenta de nuevo en un minuto.');
