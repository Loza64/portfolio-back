import { AppError } from 'src/shared/domain/app-error';

export const ensureValidPeriod = (from: string, to: string | null): void => {
  if (to && to < from) {
    throw new AppError('invalid', 'to no puede ser anterior a from.');
  }
};
