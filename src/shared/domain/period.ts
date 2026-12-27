import { AppError } from 'src/shared/errors/AppError';

export const ensureValidPeriod = (from: string, to: string | null): void => {
  if (to && to < from) {
    throw new AppError('to no puede ser anterior a from.', 400);
  }
};
