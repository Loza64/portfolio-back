import { LocalizedText } from 'src/shared/domain/localized-text';
import { Upload } from 'src/modules/uploads/domain/upload.entity';

export interface ProjectLinks {
  github?: string | null;
  app?: string | null;
}

export interface ProjectExperience {
  id: string;
  title: LocalizedText;
}

export interface ProjectTechnology {
  id: string;
  name: string;
  image: Upload | null;
}

export class Project {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: LocalizedText,
    public readonly image: Upload | null,
    public readonly links: ProjectLinks,
    public readonly from: string,
    public readonly to: string | null = null,
    public readonly experience: ProjectExperience | null = null,
    public readonly technologies: ProjectTechnology[] = [],
    public readonly createdAt: Date = new Date(),
  ) {}

  toPublic() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      image: this.image?.toPublic() ?? null,
      links: this.links,
      from: this.from,
      to: this.to,
      experience: this.experience,
      technologies: this.technologies.map(({ id, name, image }) => ({ id, name, image: image?.toPublic() ?? null })),
      createdAt: this.createdAt,
    };
  }
}
