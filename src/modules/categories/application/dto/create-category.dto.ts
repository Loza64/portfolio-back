import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { IsLocalizedText } from 'src/shared/dto/localized-text.dto';

export class CreateCategoryDto {
  @IsLocalizedText('name', 1, 60)
  name!: LocalizedText;

  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  icon!: string;

  @IsInt({ message: 'order debe ser un número entero.' })
  @Min(0, { message: 'order debe ser al menos 0.' })
  order!: number;
}
