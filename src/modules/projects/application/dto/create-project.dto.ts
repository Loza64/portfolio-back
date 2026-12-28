import { ArrayMaxSize, ArrayUnique, IsArray, IsNotEmpty, IsOptional, IsString, Length, IsUrl, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';
import { IsPeriodEnd, IsPeriodStart } from 'src/shared/dto/period.dto';
import { ImageRefDto } from 'src/modules/uploads/application/dto/image-ref.dto';
import { ExperienceRefDto } from 'src/modules/projects/application/dto/experience-ref.dto';
import { TechnologyRefDto } from 'src/modules/projects/application/dto/technology-ref.dto';

export class ProjectLinksDto {
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  github?: string | null;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  app?: string | null;
}

export class CreateProjectDto {
  @IsNotEmpty()
  @IsString()
  @Length(2, 100, { message: 'title debe tener entre 2 y 100 caracteres.' })
  title!: string;

  @IsLocalizedText('description', 10, 1000)
  description!: LocalizedText;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => ProjectLinksDto)
  links!: ProjectLinksDto;

  @IsPeriodStart()
  from!: string;

  @IsPeriodEnd()
  to?: string | null;

  @IsNotEmpty({ message: 'image es requerida: sube la imagen en /api/uploads y envía su id.' })
  @ValidateNested()
  @Type(() => ImageRefDto)
  image!: ImageRefDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ExperienceRefDto)
  experience?: ExperienceRefDto | null;

  @IsOptional()
  @IsArray({ message: 'technologies debe ser una lista.' })
  @ArrayMaxSize(20, { message: 'technologies admite hasta 20 habilidades.' })
  @ArrayUnique((technology?: TechnologyRefDto) => technology?.id, { message: 'technologies no debe repetir habilidades.' })
  @ValidateNested({ each: true })
  @Type(() => TechnologyRefDto)
  technologies?: TechnologyRefDto[];
}
