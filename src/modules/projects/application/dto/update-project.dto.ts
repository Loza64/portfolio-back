import { ArrayMaxSize, ArrayUnique, IsArray, IsOptional, IsString, Length, ValidateIf, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';
import { IsPeriodEnd, IsPeriodStart } from 'src/shared/dto/period.dto';
import { isPresent } from 'src/shared/utils/is-present.util';
import { ImageRefDto } from 'src/modules/uploads/application/dto/image-ref.dto';
import { ExperienceRefDto } from 'src/modules/projects/application/dto/experience-ref.dto';
import { TechnologyRefDto } from 'src/modules/projects/application/dto/technology-ref.dto';
import { ProjectLinksDto } from 'src/modules/projects/application/dto/create-project.dto';

export class UpdateProjectDto {
  @ValidateIf(isPresent)
  @IsString()
  @Length(2, 100, { message: 'title debe tener entre 2 y 100 caracteres.' })
  title?: string;

  @ValidateIf(isPresent)
  @IsLocalizedText('description', 10, 1000)
  description?: LocalizedText;

  @ValidateIf(isPresent)
  @ValidateNested()
  @Type(() => ProjectLinksDto)
  links?: ProjectLinksDto;

  @ValidateIf(isPresent)
  @IsPeriodStart()
  from?: string;

  @IsPeriodEnd()
  to?: string | null;

  @ValidateIf(isPresent)
  @ValidateNested()
  @Type(() => ImageRefDto)
  image?: ImageRefDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ExperienceRefDto)
  experience?: ExperienceRefDto | null;

  @ValidateIf(isPresent)
  @IsArray({ message: 'technologies debe ser una lista.' })
  @ArrayMaxSize(20, { message: 'technologies admite hasta 20 habilidades.' })
  @ArrayUnique((technology?: TechnologyRefDto) => technology?.id, { message: 'technologies no debe repetir habilidades.' })
  @ValidateNested({ each: true })
  @Type(() => TechnologyRefDto)
  technologies?: TechnologyRefDto[];
}
