import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import type { Category, CategoryRow, NewCategory } from '@/server/modules/catalog/catalog.types';
import { CategoryMapper, type CategoryInsertRow } from '@/server/modules/catalog/category.mapper';

export interface ICategoryRepository {
  findById(id: number): Category | null;
  findBySlug(slug: string): Category | null;
  listAll(): Category[];
  listActive(): Category[];
  create(data: NewCategory): Category;
  /** Правка из админки; sort_order меняется отдельно (setSortOrder) */
  update(id: number, data: Omit<NewCategory, 'sortOrder'>): Category;
  setSortOrder(id: number, sortOrder: number): void;
  delete(id: number): void;
}

function prepareStatements(db: Database) {
  return {
    findBySlug: db.prepare<[string], CategoryRow>('SELECT * FROM categories WHERE slug = ?'),
    listAll: db.prepare<[], CategoryRow>('SELECT * FROM categories ORDER BY sort_order, id'),
    listActive: db.prepare<[], CategoryRow>(
      'SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order, id',
    ),
    update: db.prepare<[Omit<CategoryInsertRow, 'sort_order'> & { id: number }], CategoryRow>(
      `UPDATE categories SET slug = @slug, name = @name, description = @description,
         image_path = @image_path, has_sizes = @has_sizes, is_active = @is_active,
         updated_at = datetime('now')
       WHERE id = @id RETURNING *`,
    ),
    setSortOrder: db.prepare<[number, number]>(
      `UPDATE categories SET sort_order = ?, updated_at = datetime('now') WHERE id = ?`,
    ),
    delete: db.prepare<[number]>('DELETE FROM categories WHERE id = ?'),
    insert: db.prepare<[CategoryInsertRow], CategoryRow>(
      `INSERT INTO categories (slug, name, description, image_path, has_sizes, sort_order, is_active)
       VALUES (@slug, @name, @description, @image_path, @has_sizes, @sort_order, @is_active)
       RETURNING *`,
    ),
  };
}

export class CategoryRepository
  extends BaseRepository<CategoryRow, Category>
  implements ICategoryRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'categories');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: CategoryRow): Category {
    return CategoryMapper.toEntity(row);
  }

  findBySlug(slug: string): Category | null {
    const row = this.statements.findBySlug.get(slug);
    return row ? this.toEntity(row) : null;
  }

  listAll(): Category[] {
    return this.mapMany(this.statements.listAll.all());
  }

  listActive(): Category[] {
    return this.mapMany(this.statements.listActive.all());
  }

  update(id: number, data: Omit<NewCategory, 'sortOrder'>): Category {
    const { sort_order: _sortOrder, ...row } = CategoryMapper.toInsertRow({
      ...data,
      sortOrder: 0,
    });
    return this.insertedEntity(this.statements.update.get({ ...row, id }));
  }

  setSortOrder(id: number, sortOrder: number): void {
    this.statements.setSortOrder.run(sortOrder, id);
  }

  delete(id: number): void {
    this.statements.delete.run(id);
  }

  create(data: NewCategory): Category {
    return this.insertedEntity(this.statements.insert.get(CategoryMapper.toInsertRow(data)));
  }
}
