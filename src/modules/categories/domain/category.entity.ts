import { LocalizedText } from 'src/shared/domain/localized-text';

export class Category {
  constructor(
    public readonly id: string,
    public readonly name: LocalizedText,
    public readonly icon: string,
    public readonly order: number,
    public readonly createdAt: Date = new Date(),
  ) { }

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      icon: this.icon,
      order: this.order,
      createdAt: this.createdAt,
    };
  }
}
