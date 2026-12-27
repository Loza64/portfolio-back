import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { MESSAGE_LANGUAGES, MessageLanguage } from 'src/modules/messages/domain/message.entity';

export class CreateMessageDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(/^(?! )[A-Za-zÀ-ÿ]+( [A-Za-zÀ-ÿ]+)*$/, {
    message: 'firstName debe tener al menos 2 caracteres y no puede iniciar con un espacio.',
  })
  firstName!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(/^(?! )[A-Za-zÀ-ÿ]+( [A-Za-zÀ-ÿ]+)*$/, {
    message: 'lastName debe tener al menos 2 caracteres y no puede iniciar con un espacio.',
  })
  lastName!: string;

  @IsNotEmpty()
  @IsEmail()
  @MaxLength(100)
  email!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(4)
  @MaxLength(25)
  @Matches(/^\+?[1-9][\d ()-]+$/, { message: 'phone es invalido.' })
  phone!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  message!: string;

  @IsOptional()
  @IsIn(MESSAGE_LANGUAGES, { message: 'language debe ser es o en.' })
  language?: MessageLanguage;
}
