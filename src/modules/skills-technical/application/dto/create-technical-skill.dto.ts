import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ImageRefDto } from 'src/modules/uploads/application/dto/image-ref.dto';
import { CategoryRefDto } from 'src/modules/skills-technical/application/dto/category-ref.dto';

export class CreateTechnicalSkillDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^(?! ).{1,50}$/, { message: 'name debe tener hasta 50 caracteres y no iniciar con un espacio.' })
  name!: string;

  @IsNotEmpty({ message: 'image es requerida: sube la imagen en /api/uploads y envía su id.' })
  @ValidateNested()
  @Type(() => ImageRefDto)
  image!: ImageRefDto;

  @IsNotEmpty({ message: 'category es requerida: envía el id de una categoría de /api/categories.' })
  @ValidateNested()
  @Type(() => CategoryRefDto)
  category!: CategoryRefDto;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0, { message: 'percentage debe ser al menos 0.' })
  @Max(100, { message: 'percentage no puede superar 100.' })
  percentage?: number | null;
}
