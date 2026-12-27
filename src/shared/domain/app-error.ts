export type ErrorKind = 'invalid' | 'unauthorized' | 'notFound' | 'conflict' | 'unavailable';

export class AppError extends Error {
  constructor(
    public readonly kind: ErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
