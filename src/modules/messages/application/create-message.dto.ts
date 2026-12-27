import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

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
}
