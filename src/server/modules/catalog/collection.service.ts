import 'server-only';

import { CollectionMapper } from '@/server/modules/catalog/collection.mapper';
import type { ICollectionRepository } from '@/server/modules/catalog/collection.repository';
import type { IProductImageRepository } from '@/server/modules/catalog/product-image.repository';
import { ProductImageMapper } from '@/server/modules/catalog/product.mapper';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import type { CollectionCardDto } from '@/shared/dto/catalog.dto';

export class CollectionService {
  constructor(
    private readonly collections: ICollectionRepository,
    private readonly products: IProductRepository,
    private readonly images: IProductImageRepository,
  ) {}

  /**
   * Карточки для /collections: активные коллекции с числом товаров;
   * обложка — первое фото самого популярного товара коллекции.
   */
  listCards(): CollectionCardDto[] {
    const counts = this.products.countActiveByCollection();
    const leaders = this.products.listCollectionLeaders();
    const covers = Map.groupBy(
      this.images.listByProducts(leaders.map((product) => product.id)),
      (image) => image.productId,
    );

    return this.collections.listActive().map((collection) => {
      const leader = leaders.find((product) => product.collectionId === collection.id);
      const image = leader ? covers.get(leader.id)?.[0] : undefined;
      return {
        ...CollectionMapper.toDto(collection),
        productCount: counts.get(collection.id) ?? 0,
        cover: image && leader ? ProductImageMapper.toDto(image, leader.name) : null,
      };
    });
  }
}
