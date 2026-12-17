'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import {
  moveEntitySchema,
  saveCategorySchema,
  saveCollectionSchema,
} from '@/shared/schemas/catalog-entity-form';
import { entityIdSchema } from '@/shared/schemas/entity-id';
import { saveProductSchema } from '@/shared/schemas/product-form';

/*
 * Действия админки каталога (TECH.md §4.11.1, §4.11.2): только администратор (createAction
 * auth: 'admin' — гостю UNAUTHORIZED, покупателю FORBIDDEN), вход — через Zod.
 */

/** Витрина рендерится на каждый запрос, но клиентский кэш роутера Next нужно сбросить. */
function revalidateShop(): void {
  revalidatePath('/', 'layout');
}

/** Сохранение товара; ответ — свежие значения формы (новые фото уже с id, а не черновики). */
export const saveProductAction = createAction({
  schema: saveProductSchema,
  auth: 'admin',
  handler: async ({ id, data }) => {
    const services = getServices();
    const saved = await services.adminProducts.save(id, data);
    revalidateShop();
    return services.adminProducts.getForEdit(saved.id);
  },
});

export const setProductActiveAction = createAction({
  schema: entityIdSchema.extend({ active: z.boolean() }),
  auth: 'admin',
  handler: ({ id, active }) => {
    getServices().adminProducts.setActive(id, active);
    revalidateShop();
    return { id, active };
  },
});

/** Жёсткое удаление (только без заказов) → список товаров. */
export const deleteProductAction = createAction({
  schema: entityIdSchema,
  auth: 'admin',
  handler: async ({ id }) => {
    await getServices().adminProducts.delete(id);
    revalidateShop();
    redirect('/admin/products');
  },
});

export const saveCategoryAction = createAction({
  schema: saveCategorySchema,
  auth: 'admin',
  handler: async ({ id, data }) => {
    const category = await getServices().adminCategories.save(id, data);
    revalidateShop();
    return category;
  },
});

export const deleteCategoryAction = createAction({
  schema: entityIdSchema,
  auth: 'admin',
  handler: async ({ id }) => {
    await getServices().adminCategories.delete(id);
    revalidateShop();
    return { id };
  },
});

export const moveCategoryAction = createAction({
  schema: moveEntitySchema,
  auth: 'admin',
  handler: ({ id, direction }) => {
    getServices().adminCategories.move(id, direction);
    revalidateShop();
    return { id };
  },
});

export const saveCollectionAction = createAction({
  schema: saveCollectionSchema,
  auth: 'admin',
  handler: ({ id, data }) => {
    const collection = getServices().adminCollections.save(id, data);
    revalidateShop();
    return collection;
  },
});

export const deleteCollectionAction = createAction({
  schema: entityIdSchema,
  auth: 'admin',
  handler: ({ id }) => {
    const result = getServices().adminCollections.delete(id);
    revalidateShop();
    return result;
  },
});

export const moveCollectionAction = createAction({
  schema: moveEntitySchema,
  auth: 'admin',
  handler: ({ id, direction }) => {
    getServices().adminCollections.move(id, direction);
    revalidateShop();
    return { id };
  },
});
