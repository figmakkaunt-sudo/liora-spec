import { findPickupPoint } from '@/shared/constants/cities';
import { DELIVERY_METHOD_LABELS } from '@/shared/constants/labels';
import {
  DELIVERY_TARIFFS,
  FREE_DELIVERY_THRESHOLD,
  type DeliveryMethod,
} from '@/shared/constants/orders';
import { STORE } from '@/shared/constants/store';

/** Детали доставки после проверки формы: общий вид для всех способов. */
export type DeliveryDetails = {
  method: DeliveryMethod;
  address: string | null;
  pickupPointId: string | null;
  postalCode: string | null;
};

/** Куда везти заказ — поля заказа в БД (снимок: справочник ПВЗ может измениться). */
export type DeliveryDestination = {
  postalCode: string | null;
  address: string | null;
  pickupPoint: string | null;
};

export type DeliveryIssue = { path: string[]; message: string };

/**
 * Способ доставки (TECH.md §8.2, Open/Closed): стоимость, проверка, описание.
 * Новый способ — новый класс и запись в реестре; OrderService не меняется.
 */
export abstract class DeliveryStrategy {
  abstract readonly method: DeliveryMethod;

  get label(): string {
    return DELIVERY_METHOD_LABELS[this.method];
  }

  /** Тариф без учёта порога, копейки */
  get tariff(): number {
    return DELIVERY_TARIFFS[this.method];
  }

  /** Стоимость по сумме товаров со скидкой: от 5 000 ₽ — бесплатно (TECH.md §4.7). */
  calculateCost(goodsTotal: number): number {
    return goodsTotal >= FREE_DELIVERY_THRESHOLD ? 0 : this.tariff;
  }

  /** Проверки, которые связывают доставку с другими полями формы (например, с городом). */
  validate(_details: DeliveryDetails, _city: string): DeliveryIssue[] {
    return [];
  }

  destination(details: DeliveryDetails, _city: string): DeliveryDestination {
    return { postalCode: details.postalCode, address: details.address, pickupPoint: null };
  }

  /** Строка «куда» для страницы заказа, письма и ЛК. */
  abstract describe(destination: DeliveryDestination, city: string): string;
}

class CdekPickupDelivery extends DeliveryStrategy {
  readonly method = 'cdek_pickup';

  override validate(details: DeliveryDetails, city: string): DeliveryIssue[] {
    return findPickupPoint(city, details.pickupPointId ?? '')
      ? []
      : [{ path: ['delivery', 'pickupPointId'], message: 'Выберите пункт выдачи в своём городе' }];
  }

  override destination(details: DeliveryDetails, city: string): DeliveryDestination {
    const point = findPickupPoint(city, details.pickupPointId ?? '');
    return {
      postalCode: details.postalCode,
      address: null,
      pickupPoint: point ? `${point.address} (${point.id.toUpperCase()})` : null,
    };
  }

  describe(destination: DeliveryDestination, city: string): string {
    return joinParts(city, destination.pickupPoint);
  }
}

class CourierDelivery extends DeliveryStrategy {
  readonly method = 'courier';

  describe(destination: DeliveryDestination, city: string): string {
    return joinParts(destination.postalCode, city, destination.address);
  }
}

class RussianPostDelivery extends DeliveryStrategy {
  readonly method = 'russian_post';

  describe(destination: DeliveryDestination, city: string): string {
    return joinParts(destination.postalCode, city, destination.address);
  }
}

class StorePickupDelivery extends DeliveryStrategy {
  readonly method = 'store_pickup';

  override destination(details: DeliveryDetails): DeliveryDestination {
    return { postalCode: details.postalCode, address: null, pickupPoint: null };
  }

  describe(): string {
    return `Бутик ${STORE.name}: ${STORE.addressLines.join(', ')}`;
  }
}

function joinParts(...parts: (string | null)[]): string {
  return parts.filter((part): part is string => Boolean(part)).join(', ');
}

const DELIVERY_STRATEGIES: Readonly<Record<DeliveryMethod, DeliveryStrategy>> = {
  cdek_pickup: new CdekPickupDelivery(),
  courier: new CourierDelivery(),
  russian_post: new RussianPostDelivery(),
  store_pickup: new StorePickupDelivery(),
};

export function deliveryStrategy(method: DeliveryMethod): DeliveryStrategy {
  return DELIVERY_STRATEGIES[method];
}
