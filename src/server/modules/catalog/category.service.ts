import 'server-only';

import { CategoryMapper } from '@/server/modules/catalog/category.mapper';
import type { ICategoryRepository } from '@/server/modules/catalog/category.repository';
import type { CategoryDto } from '@/shared/dto/catalog.dto';

export class CategoryService {
  constructor(private readonly categories: ICategoryRepository) {}

  /** Активные категории в порядке sort_order — для меню и главной. */
  listActive(): CategoryDto[] {
    return this.categories.listActive().map((category) => CategoryMapper.toDto(category));
  }

  /** Активная категория по slug; скрытая — как несуществующая. */
  getActiveBySlug(slug: string): CategoryDto | null {
    const category = this.categories.findBySlug(slug);
    return category?.isActive ? CategoryMapper.toDto(category) : null;
  }
}
