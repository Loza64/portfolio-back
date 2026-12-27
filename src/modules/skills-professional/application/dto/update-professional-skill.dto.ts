import { IsString, Length, ValidateIf } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';
import { isPresent } from 'src/shared/utils/is-present.util';

export class UpdateProfessionalSkillDto {
  @ValidateIf(isPresent)
  @IsLocalizedText('name', 1, 60)
  name?: LocalizedText;

  @ValidateIf(isPresent)
  @IsString()
  @Length(1, 50)
  icon?: string;
}
