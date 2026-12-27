import { IsNotEmpty, IsString, Length } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';

export class CreateServiceDto {
  @IsLocalizedText('name', 1, 60)
  name!: LocalizedText;

  @IsLocalizedText('description', 10, 160)
  description!: LocalizedText;

  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  icon!: string;
}
