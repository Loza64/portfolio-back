import { IsMongoId } from 'class-validator';

export class ImageRefDto {
  @IsMongoId({ message: 'image.id debe ser el id de una imagen subida en /api/uploads.' })
  id!: string;
}
