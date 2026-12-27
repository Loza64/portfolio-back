import { applyDecorators } from 'src/shared/dto/apply-decorators';
import { IsNotEmpty, IsString, Length, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export const IsLocalizedText = (field: string, min: number, max: number): PropertyDecorator => {
  const message = (language: string) => `${field}.${language} debe tener entre ${min} y ${max} caracteres.`;

  class LocalizedTextDto {
    @IsString({ message: message('es') })
    @Length(min, max, { message: message('es') })
    es!: string;

    @IsString({ message: message('en') })
    @Length(min, max, { message: message('en') })
    en!: string;
  }

  const required = { message: `${field} debe incluir los textos es y en.` };
  return applyDecorators(IsNotEmpty(required), ValidateNested(required), Type(() => LocalizedTextDto));
};
