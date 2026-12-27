import { IsInt, IsString, Length, Min, ValidateIf } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';
import { isPresent } from 'src/shared/utils/is-present.util';

export class UpdateCategoryDto {
  @ValidateIf(isPresent)
  @IsLocalizedText('name', 1, 60)
  name?: LocalizedText;

  @ValidateIf(isPresent)
  @IsString()
  @Length(1, 50)
  icon?: string;

  @ValidateIf(isPresent)
  @IsInt({ message: 'order debe ser un número entero.' })
  @Min(0, { message: 'order debe ser al menos 0.' })
  order?: number;
}
