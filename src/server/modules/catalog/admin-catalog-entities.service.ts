import 'server-only';

import { ConflictError, NotFoundError, ValidationError } from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import { AdminProductMapper } from '@/server/modules/catalog/admin-product.mapper';
import type { ICategoryRepository } from '@/server/modules/catalog/category.repository';
import type { ICollectionRepository } from '@/server/modules/catalog/collection.repository';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import { categoryImagePathFor, type MediaService } from '@/server/modules/media/media.service';
import { ITEM_FORMS, pluralize } from '@/lib/pluralize';
import type { AdminCategoryDto, AdminCollectionDto } from '@/shared/dto/admin.dto';
import type {
  CategoryFormData,
  CollectionFormData,
  MoveDirection,
} from '@/shared/schemas/catalog-entity-form';

type Sortable = { id: number };
type SortableRepository = {
  listAll(): Sortable[];
  setSortOrder(id: number, sortOrder: number): void;
};

/**
 * Кнопки ↑↓ (TECH.md §4.11.2): элемент меняется местами с соседом, порядок перенумеровывается
 * подряд с 1 — дыры и повторы sort_order после правок исчезают.
 */
function moveEntity(
  repository: SortableRepository,
  uow: IUnitOfWork,
  id: number,
  direction: MoveDirection,
): void {
  uow.run(() => {
    const list = repository.listAll();
    const index = list.findIndex((entity) => entity.id === id);
    if (index < 0) throw new NotFoundError();
    const target = direction === 'up' ? index - 1 : index + 1;
    const current = list[index];
    const neighbour = list[target];
    if (!current || !neighbour) return;
    list[index] = neighbour;
    list[target] = current;
    list.forEach((entity, position) => {
      repository.setSortOrder(entity.id, position + 1);
    });
  });
}

function countLabel(count: number): string {
  return `${String(count)} ${pluralize(count, ITEM_FORMS)}`;
}

type CategoryDeps = {
  categories: ICategoryRepository;
  products: Pick<IProductRepository, 'countByCategory'>;
  media: Pick<MediaService, 'inspectStaged' | 'commitCategoryImage' | 'removeByUrls' | 'publicUrl'>;
  uow: IUnitOfWork;
  logger: ILogger;
};

/** Категории в админке (TECH.md §4.11.2). */
export class AdminCategoryService {
  constructor(private readonly deps: CategoryDeps) {}

  list(): AdminCategoryDto[] {
    const counts = this.deps.products.countByCategory();
    return this.deps.categories
      .listAll()
      .map((category) => AdminProductMapper.toCategoryDto(category, counts.get(category.id) ?? 0));
  }

  /**
   * Создание и правка. «Есть размеры» нельзя переключить, пока в категории есть товары:
   * их варианты перестали бы соответствовать категории. Новое изображение переносится из
   * черновиков до записи (путь не зависит от id), прежнее удаляется после.
   */
  async save(id: number | null, data: CategoryFormData): Promise<AdminCategoryDto> {
    const { categories } = this.deps;
    const existing = id === null ? null : categories.findById(id);
    if (id !== null && !existing) throw new NotFoundError('Категория не найдена');

    const errors: Record<string, string[]> = {};
    const bySlug = categories.findBySlug(data.slug);
    if (bySlug && bySlug.id !== existing?.id) {
      errors.slug = [`Такой slug уже у категории «${bySlug.name}»`];
    }
    const productCount = existing
      ? (this.deps.products.countByCategory().get(existing.id) ?? 0)
      : 0;
    if (existing && existing.hasSizes !== data.hasSizes && productCount > 0) {
      errors.hasSizes = [`Нельзя изменить, пока в категории ${countLabel(productCount)}`];
    }
    if (data.imageUploadId && !(await this.deps.media.inspectStaged(data.imageUploadId))) {
      errors.imageUploadId = ['Загрузка устарела — выберите изображение заново'];
    }
    if (Object.keys(errors).length > 0) throw new ValidationError(undefined, errors);

    let imagePath = data.removeImage ? null : (existing?.imagePath ?? null);
    if (data.imageUploadId) {
      await this.deps.media.commitCategoryImage(data.imageUploadId);
      imagePath = this.deps.media.publicUrl(categoryImagePathFor(data.imageUploadId));
    }
    const fields = {
      slug: data.slug,
      name: data.name,
      description: data.description,
      imagePath,
      hasSizes: data.hasSizes,
      isActive: data.isActive,
    };
    const saved = this.deps.uow.run(() =>
      existing
        ? categories.update(existing.id, fields)
        : categories.create({ ...fields, sortOrder: categories.listAll().length + 1 }),
    );
    const previous = existing?.imagePath;
    if (previous && previous !== imagePath) await this.deps.media.removeByUrls([previous]);
    return AdminProductMapper.toCategoryDto(saved, productCount);
  }

  /** Категорию с товарами удалить нельзя — сообщение с их числом. */
  async delete(id: number): Promise<void> {
    const category = this.deps.categories.findById(id);
    if (!category) throw new NotFoundError('Категория не найдена');
    const count = this.deps.products.countByCategory().get(id) ?? 0;
    if (count > 0) {
      throw new ConflictError(
        `Нельзя удалить категорию «${category.name}»: в ней ${countLabel(count)}. Перенесите их или деактивируйте категорию`,
      );
    }
    this.deps.uow.run(() => {
      this.deps.categories.delete(id);
    });
    if (category.imagePath) await this.deps.media.removeByUrls([category.imagePath]);
  }

  move(id: number, direction: MoveDirection): void {
    moveEntity(this.deps.categories, this.deps.uow, id, direction);
  }
}

type CollectionDeps = {
  collections: ICollectionRepository;
  products: Pick<IProductRepository, 'countByCollection'>;
  uow: IUnitOfWork;
};

/** Коллекции в админке (TECH.md §4.11.2). */
export class AdminCollectionService {
  constructor(private readonly deps: CollectionDeps) {}

  list(): AdminCollectionDto[] {
    const counts = this.deps.products.countByCollection();
    return this.deps.collections
      .listAll()
      .map((collection) =>
        AdminProductMapper.toCollectionDto(collection, counts.get(collection.id) ?? 0),
      );
  }

  save(id: number | null, data: CollectionFormData): AdminCollectionDto {
    const { collections } = this.deps;
    const existing = id === null ? null : collections.findById(id);
    if (id !== null && !existing) throw new NotFoundError('Коллекция не найдена');
    const bySlug = collections.findBySlug(data.slug);
    if (bySlug && bySlug.id !== existing?.id) {
      throw new ValidationError(undefined, {
        slug: [`Такой slug уже у коллекции «${bySlug.name}»`],
      });
    }
    const saved = this.deps.uow.run(() =>
      existing
        ? collections.update(existing.id, data)
        : collections.create({ ...data, sortOrder: collections.listAll().length + 1 }),
    );
    const count = this.deps.products.countByCollection().get(saved.id) ?? 0;
    return AdminProductMapper.toCollectionDto(saved, count);
  }

  /** Удаление коллекции: её товары остаются без коллекции (collection_id = NULL). */
  delete(id: number): { unlinkedProducts: number } {
    if (!this.deps.collections.findById(id)) throw new NotFoundError('Коллекция не найдена');
    const unlinkedProducts = this.deps.products.countByCollection().get(id) ?? 0;
    this.deps.uow.run(() => {
      this.deps.collections.delete(id);
    });
    return { unlinkedProducts };
  }

  move(id: number, direction: MoveDirection): void {
    moveEntity(this.deps.collections, this.deps.uow, id, direction);
  }
}
