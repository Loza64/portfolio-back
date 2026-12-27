import { Category } from 'src/modules/categories/domain/category.entity';
import { Upload } from 'src/modules/uploads/domain/upload.entity';

export class TechnicalSkill {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly image: Upload | null,
    public readonly category: Category | null,
    public readonly percentage: number | null = null,
    public readonly createdAt: Date = new Date(),
  ) {}

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      image: this.image?.toPublic() ?? null,
      category: this.category?.toPublic() ?? null,
      percentage: this.percentage,
      createdAt: this.createdAt,
    };
  }
}
