import { IsISO8601, IsOptional, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { applyDecorators } from 'src/shared/dto/apply-decorators';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const IsPeriodStart = (): PropertyDecorator =>
  applyDecorators(
    Matches(DATE, { message: 'from debe tener el formato YYYY-MM-DD.' }),
    IsISO8601({ strict: true }, { message: 'from debe ser una fecha válida.' }),
  );

export const IsPeriodEnd = (): PropertyDecorator =>
  applyDecorators(
    Transform(({ value }) => (value === '' ? null : value)),
    IsOptional(),
    Matches(DATE, { message: 'to debe tener el formato YYYY-MM-DD, o quedar vacío si es actual.' }),
    IsISO8601({ strict: true }, { message: 'to debe ser una fecha válida.' }),
  );
