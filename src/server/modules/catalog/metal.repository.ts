import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import type { Metal, MetalRow, NewMetal } from '@/server/modules/catalog/catalog.types';
import { MetalMapper } from '@/server/modules/catalog/metal.mapper';
import type { MetalCode } from '@/shared/constants/catalog';

export interface IMetalRepository {
  findById(id: number): Metal | null;
  findByCode(code: MetalCode): Metal | null;
  listAll(): Metal[];
  create(data: NewMetal): Metal;
}

function prepareStatements(db: Database) {
  return {
    findByCode: db.prepare<[string], MetalRow>('SELECT * FROM metals WHERE code = ?'),
    listAll: db.prepare<[], MetalRow>('SELECT * FROM metals ORDER BY sort_order, id'),
    insert: db.prepare<[Omit<MetalRow, 'id'>], MetalRow>(
      'INSERT INTO metals (code, name, sort_order) VALUES (@code, @name, @sort_order) RETURNING *',
    ),
  };
}

export class MetalRepository extends BaseRepository<MetalRow, Metal> implements IMetalRepository {
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'metals');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: MetalRow): Metal {
    return MetalMapper.toEntity(row);
  }

  findByCode(code: MetalCode): Metal | null {
    const row = this.statements.findByCode.get(code);
    return row ? this.toEntity(row) : null;
  }

  listAll(): Metal[] {
    return this.mapMany(this.statements.listAll.all());
  }

  create(data: NewMetal): Metal {
    return this.insertedEntity(this.statements.insert.get(MetalMapper.toInsertRow(data)));
  }
}
