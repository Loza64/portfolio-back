import { IsMongoId } from 'class-validator';

export class ExperienceRefDto {
  @IsMongoId({ message: 'experience.id debe ser el id de una experiencia de /api/about.' })
  id!: string;
}
