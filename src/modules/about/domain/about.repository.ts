import { PaginationQuery, PaginationResponse } from 'src/shared/domain/pagination';
import { LocalizedText } from 'src/shared/domain/localized-text';
import { About } from 'src/modules/about/domain/about.entity';

export type AboutChanges = Partial<Pick<About, 'title' | 'description' | 'icon' | 'from' | 'to'>>;

export interface AboutRepository {
  findAll(query: PaginationQuery): Promise<PaginationResponse<About>>;
  findById(id: string): Promise<About | null>;
  existsByTitle(title: LocalizedText): Promise<boolean>;
  save(about: About): Promise<About>;
  update(id: string, changes: AboutChanges): Promise<About | null>;
  delete(id: string): Promise<boolean>;
}

export const ABOUT_REPOSITORY = Symbol('ABOUT_REPOSITORY');
