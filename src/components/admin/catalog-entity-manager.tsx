'use client';

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState, useTransition } from 'react';
import { toast } from '@/lib/toast';

import { CatalogEntityForm, type CatalogEntityKind } from '@/components/admin/catalog-entity-form';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ITEM_FORMS, pluralize } from '@/lib/pluralize';
import {
  deleteCategoryAction,
  deleteCollectionAction,
  moveCategoryAction,
  moveCollectionAction,
} from '@/server/actions/admin-catalog.actions';
import type { AdminCategoryDto, AdminCollectionDto } from '@/shared/dto/admin.dto';

type Entity = AdminCategoryDto | AdminCollectionDto;

type CatalogEntityManagerProps =
  | { kind: 'category'; items: AdminCategoryDto[] }
  | { kind: 'collection'; items: AdminCollectionDto[] };

const COPY: Readonly<
  Record<CatalogEntityKind, { add: string; create: string; edit: string; one: string }>
> = {
  category: {
    add: 'Добавить категорию',
    create: 'Новая категория',
    edit: 'Категория',
    one: 'категорию',
  },
  collection: {
    add: 'Добавить коллекцию',
    create: 'Новая коллекция',
    edit: 'Коллекция',
    one: 'коллекцию',
  },
};

function countLabel(count: number): string {
  return `${String(count)} ${pluralize(count, ITEM_FORMS)}`;
}

/**
 * Категории и коллекции (TECH.md §4.11.2): список в порядке sort_order с кнопками ↑↓,
 * создание и правка в модальном окне, удаление с подтверждением. Категорию с товарами сервер
 * удалить не даст (сообщение с числом товаров); у коллекции товары останутся без коллекции.
 */
export function CatalogEntityManager({ kind, items }: CatalogEntityManagerProps) {
  const copy = COPY[kind];
  const [editing, setEditing] = useState<Entity | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Entity | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const entities: readonly Entity[] = items;

  const move = (entity: Entity, direction: 'up' | 'down') => {
    startTransition(async () => {
      const action = kind === 'category' ? moveCategoryAction : moveCollectionAction;
      const result = await action({ id: entity.id, direction });
      if (!result.ok) toast.error(result.error.message);
    });
  };

  const remove = (entity: Entity) => {
    startTransition(async () => {
      if (kind === 'category') {
        const result = await deleteCategoryAction({ id: entity.id });
        if (!result.ok) {
          setDeleteError(result.error.message);
          return;
        }
        toast.success(`Категория «${entity.name}» удалена`);
      } else {
        const result = await deleteCollectionAction({ id: entity.id });
        if (!result.ok) {
          setDeleteError(result.error.message);
          return;
        }
        const unlinked = result.data.unlinkedProducts;
        toast.success(
          unlinked > 0
            ? `Коллекция удалена, ${countLabel(unlinked)} теперь без коллекции`
            : 'Коллекция удалена',
        );
      }
      setDeleting(null);
    });
  };

  const columns: DataTableColumn<Entity>[] = [
    {
      key: 'order',
      header: <span className="sr-only">Порядок</span>,
      className: 'w-20',
      cell: (entity) => {
        const index = entities.indexOf(entity);
        return (
          <div className="flex gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={pending || index === 0}
              aria-label={`Выше: ${entity.name}`}
              onClick={() => {
                move(entity, 'up');
              }}
            >
              <ArrowUp aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={pending || index === entities.length - 1}
              aria-label={`Ниже: ${entity.name}`}
              onClick={() => {
                move(entity, 'down');
              }}
            >
              <ArrowDown aria-hidden="true" />
            </Button>
          </div>
        );
      },
    },
    ...(kind === 'category'
      ? [
          {
            key: 'image',
            header: <span className="sr-only">Изображение</span>,
            className: 'w-14',
            cell: (entity: Entity) => {
              const src = 'imageUrl' in entity ? entity.imageUrl : null;
              return (
                <div className="relative size-10 overflow-hidden rounded-md bg-surface-muted">
                  {src && <Image src={src} alt="" fill sizes="40px" className="object-cover" />}
                </div>
              );
            },
          },
        ]
      : []),
    {
      key: 'name',
      header: 'Название',
      cell: (entity) => (
        <div className="flex flex-col">
          <span className="font-medium">{entity.name}</span>
          <span className="text-xs text-text-muted">{entity.slug}</span>
        </div>
      ),
    },
    ...(kind === 'category'
      ? [
          {
            key: 'sizes',
            header: 'Размеры',
            cell: (entity: Entity) =>
              'hasSizes' in entity && entity.hasSizes ? (
                'есть'
              ) : (
                <span className="text-text-muted">нет</span>
              ),
          },
        ]
      : []),
    {
      key: 'active',
      header: 'Статус',
      cell: (entity) =>
        entity.isActive ? (
          <Badge variant="secondary">Активна</Badge>
        ) : (
          <Badge variant="outline" className="text-text-muted">
            Скрыта
          </Badge>
        ),
    },
    {
      key: 'count',
      header: 'Товаров',
      className: 'text-right',
      cell: (entity) => entity.productCount,
    },
    {
      key: 'actions',
      header: <span className="sr-only">Действия</span>,
      className: 'text-right',
      cell: (entity) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Изменить: ${entity.name}`}
            onClick={() => {
              setEditing(entity);
            }}
          >
            <Pencil aria-hidden="true" />
            Изменить
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Удалить: ${entity.name}`}
            onClick={() => {
              setDeleteError(null);
              setDeleting(entity);
            }}
          >
            <Trash2 aria-hidden="true" />
            Удалить
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button
          type="button"
          onClick={() => {
            setEditing('new');
          }}
        >
          <Plus aria-hidden="true" />
          {copy.add}
        </Button>
      </div>
      <DataTable
        caption={kind === 'category' ? 'Категории каталога' : 'Коллекции'}
        columns={columns}
        rows={entities}
        rowKey={(entity) => entity.id}
        rowClassName={(entity) => (entity.isActive ? undefined : 'bg-surface-muted/50')}
        empty="Пока пусто"
      />

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing === 'new' ? copy.create : `${copy.edit} «${editing?.name ?? ''}»`}
            </DialogTitle>
            <DialogDescription>
              Порядок в меню и на главной меняется стрелками в списке.
            </DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <CatalogEntityForm
              key={editing === 'new' ? 'new' : editing.id}
              kind={kind}
              entity={editing === 'new' ? null : editing}
              onSaved={() => {
                setEditing(null);
              }}
              onCancel={() => {
                setEditing(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title={`Удалить ${copy.one} «${deleting?.name ?? ''}»?`}
        description={
          kind === 'category'
            ? 'Категорию с товарами удалить нельзя — сначала перенесите или удалите их.'
            : deleting && deleting.productCount > 0
              ? `Товаров в коллекции: ${String(deleting.productCount)}. Они останутся в каталоге, но без коллекции.`
              : 'В коллекции нет товаров.'
        }
        confirmLabel="Удалить"
        pending={pending}
        error={deleteError}
        onConfirm={() => {
          if (deleting) remove(deleting);
        }}
      />
    </>
  );
}
