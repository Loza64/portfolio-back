import { IsMongoId } from 'class-validator';

export class TechnologyRefDto {
  @IsMongoId({ message: 'Cada technologies.id debe ser el id de una habilidad de /api/skills/technical.' })
  id!: string;
}
