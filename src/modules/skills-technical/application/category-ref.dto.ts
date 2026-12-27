import { IsMongoId } from 'class-validator';

export class CategoryRefDto {
  @IsMongoId({ message: 'category.id debe ser el id de una categoría de /api/categories.' })
  id!: string;
}
