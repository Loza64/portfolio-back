import { IsString, Length, Matches, ValidateIf } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';
import { IsPeriodEnd, IsPeriodStart } from 'src/shared/dto/period.dto';
import { isPresent } from 'src/shared/utils/is-present.util';

const ICON = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export class UpdateAboutDto {
  @ValidateIf(isPresent)
  @IsLocalizedText('title', 5, 120)
  title?: LocalizedText;

  @ValidateIf(isPresent)
  @IsLocalizedText('description', 10, 1000)
  description?: LocalizedText;

  @ValidateIf(isPresent)
  @IsString()
  @Length(1, 50)
  @Matches(ICON, { message: 'icon debe ser un nombre de icono de Lucide, por ejemplo graduation-cap.' })
  icon?: string;

  @ValidateIf(isPresent)
  @IsPeriodStart()
  from?: string;

  @IsPeriodEnd()
  to?: string | null;
}
