import { IsNotEmpty, IsString, Length } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';

export class CreateProfessionalSkillDto {
  @IsLocalizedText('name', 1, 60)
  name!: LocalizedText;

  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  icon!: string;
}
