import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import type {
  Collection,
  CollectionRow,
  NewCollection,
} from '@/server/modules/catalog/catalog.types';
import {
  CollectionMapper,
  type CollectionInsertRow,
} from '@/server/modules/catalog/collection.mapper';

export interface ICollectionRepository {
  findById(id: number): Collection | null;
  findBySlug(slug: string): Collection | null;
  listAll(): Collection[];
  listActive(): Collection[];
  create(data: NewCollection): Collection;
  update(id: number, data: Omit<NewCollection, 'sortOrder'>): Collection;
  setSortOrder(id: number, sortOrder: number): void;
  /** Товары коллекции получают collection_id = NULL (ON DELETE SET NULL) */
  delete(id: number): void;
}

function prepareStatements(db: Database) {
  return {
    findBySlug: db.prepare<[string], CollectionRow>('SELECT * FROM collections WHERE slug = ?'),
    listAll: db.prepare<[], CollectionRow>('SELECT * FROM collections ORDER BY sort_order, id'),
    listActive: db.prepare<[], CollectionRow>(
      'SELECT * FROM collections WHERE is_active = 1 ORDER BY sort_order, id',
    ),
    update: db.prepare<[Omit<CollectionInsertRow, 'sort_order'> & { id: number }], CollectionRow>(
      `UPDATE collections SET slug = @slug, name = @name, description = @description,
         is_active = @is_active, updated_at = datetime('now')
       WHERE id = @id RETURNING *`,
    ),
    setSortOrder: db.prepare<[number, number]>(
      `UPDATE collections SET sort_order = ?, updated_at = datetime('now') WHERE id = ?`,
    ),
    delete: db.prepare<[number]>('DELETE FROM collections WHERE id = ?'),
    insert: db.prepare<[CollectionInsertRow], CollectionRow>(
      `INSERT INTO collections (slug, name, description, sort_order, is_active)
       VALUES (@slug, @name, @description, @sort_order, @is_active)
       RETURNING *`,
    ),
  };
}

export class CollectionRepository
  extends BaseRepository<CollectionRow, Collection>
  implements ICollectionRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'collections');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: CollectionRow): Collection {
    return CollectionMapper.toEntity(row);
  }

  findBySlug(slug: string): Collection | null {
    const row = this.statements.findBySlug.get(slug);
    return row ? this.toEntity(row) : null;
  }

  listAll(): Collection[] {
    return this.mapMany(this.statements.listAll.all());
  }

  listActive(): Collection[] {
    return this.mapMany(this.statements.listActive.all());
  }

  update(id: number, data: Omit<NewCollection, 'sortOrder'>): Collection {
    const { sort_order: _sortOrder, ...row } = CollectionMapper.toInsertRow({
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

  create(data: NewCollection): Collection {
    return this.insertedEntity(this.statements.insert.get(CollectionMapper.toInsertRow(data)));
  }
}
