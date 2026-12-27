import { LocalizedText } from 'src/shared/domain/localized-text';

export const DEFAULT_ABOUT_ICON = 'briefcase-business';

export class About {
  constructor(
    public readonly id: string,
    public readonly title: LocalizedText,
    public readonly description: LocalizedText,
    public readonly icon: string,
    public readonly from: string,
    public readonly to: string | null = null,
    public readonly createdAt: Date = new Date(),
  ) {}

  toPublic() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      icon: this.icon,
      from: this.from,
      to: this.to,
      createdAt: this.createdAt,
    };
  }
}
