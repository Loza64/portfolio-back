import { IsOptional, IsString, Length, Matches } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';
import { IsPeriodEnd, IsPeriodStart } from 'src/shared/dto/period.dto';

const ICON = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export class CreateAboutDto {
  @IsLocalizedText('title', 5, 120)
  title!: LocalizedText;

  @IsLocalizedText('description', 10, 1000)
  description!: LocalizedText;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  @Matches(ICON, { message: 'icon debe ser un nombre de icono de Lucide, por ejemplo graduation-cap.' })
  icon?: string;

  @IsPeriodStart()
  from!: string;

  @IsPeriodEnd()
  to?: string | null;
}
