import { IsInt, IsOptional, IsString, Matches, Max, Min, ValidateIf, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { isPresent } from 'src/shared/utils/is-present.util';
import { ImageRefDto } from 'src/modules/uploads/application/dto/image-ref.dto';
import { CategoryRefDto } from 'src/modules/skills-technical/application/dto/category-ref.dto';

export class UpdateTechnicalSkillDto {
  @ValidateIf(isPresent)
  @IsString()
  @Matches(/^(?! ).{1,50}$/, { message: 'name debe tener hasta 50 caracteres y no iniciar con un espacio.' })
  name?: string;

  @ValidateIf(isPresent)
  @ValidateNested()
  @Type(() => ImageRefDto)
  image?: ImageRefDto;

  @ValidateIf(isPresent)
  @ValidateNested()
  @Type(() => CategoryRefDto)
  category?: CategoryRefDto;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0, { message: 'percentage debe ser al menos 0.' })
  @Max(100, { message: 'percentage no puede superar 100.' })
  percentage?: number | null;
}
