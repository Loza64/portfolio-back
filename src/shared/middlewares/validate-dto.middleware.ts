import 'reflect-metadata';
import { ClassConstructor } from 'class-transformer/types/interfaces';
import { NextFunction, Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { toFieldMessages } from 'src/shared/errors/error-message';

const REQUIRED = 'Es obligatorio.';

const DEFAULTS: Record<string, string> = {
  isNotEmpty: REQUIRED,
  isString: 'Debe ser texto.',
  isInt: 'Debe ser un número entero.',
  isEmail: 'Debe ser un correo válido.',
  isUrl: 'Debe ser una dirección válida, con http:// o https://.',
  whitelistValidation: 'Campo no permitido.',
};

const LIBRARY_MESSAGE = /^(property |nested property |each value |an unknown value)|( must | should )/;

const translate = (rule: string, message: string): string => {
  if (!LIBRARY_MESSAGE.test(message)) return message;
  const limit = message.match(/(longer|shorter) than or equal to (\d+)/);
  if (limit) return `Debe tener ${limit[1] === 'longer' ? 'al menos' : 'como máximo'} ${limit[2]} caracteres.`;
  return DEFAULTS[rule] ?? 'Valor inválido.';
};

const messagesOf = ({ value, constraints = {} }: ValidationError): string[] => {
  const { isNotEmpty, unknownValue } = constraints;
  if (unknownValue) return ['Valor inválido.'];
  if (isNotEmpty) return [translate('isNotEmpty', isNotEmpty)];
  if (value === undefined || value === null) return [REQUIRED];
  return Object.entries(constraints).map(([rule, message]) => translate(rule, message));
};

const collect = (errors: ValidationError[], parent = ''): Record<string, string[]> =>
  Object.assign(
    {},
    ...errors.map((error) => {
      const field = `${parent}${error.property ?? 'body'}`;
      return {
        ...(error.constraints && { [field]: messagesOf(error) }),
        ...collect(error.children ?? [], `${field}.`),
      };
    }),
  );

export const validateDTO = <T extends object>(dtoClass: ClassConstructor<T>) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dto = plainToInstance(dtoClass, req.body ?? {});
    const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });

    if (errors.length > 0) {
      res.status(400).json({ status: 400, message: toFieldMessages(collect(errors)) });
      return;
    }

    req.body = dto;
    next();
  };
};
