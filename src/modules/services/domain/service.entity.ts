import { LocalizedText } from 'src/shared/domain/localized-text';

export class Service {
  constructor(
    public readonly id: string,
    public readonly name: LocalizedText,
    public readonly description: LocalizedText | null,
    public readonly icon: string,
    public readonly createdAt: Date = new Date(),
  ) { }

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      icon: this.icon,
      createdAt: this.createdAt,
    };
  }
}
