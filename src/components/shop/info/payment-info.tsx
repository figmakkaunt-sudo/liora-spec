import Link from 'next/link';

import { PAYMENT_METHOD_LABELS } from '@/shared/constants/labels';
import { ACCOUNT_ORDERS_PATH } from '@/shared/constants/navigation';
import { PAYMENT_METHODS, type PaymentMethod } from '@/shared/constants/orders';
import { STORE } from '@/shared/constants/store';

/** Подробности по способам оплаты; названия — из общего словаря подписей чекаута */
const PAYMENT_DETAILS: Readonly<Record<PaymentMethod, string>> = {
  cash_on_delivery:
    'Наличными или банковской картой курьеру, в пункте выдачи СДЭК или в бутике. Для «Почты России» — наложенным платежом в отделении.',
  card_online:
    'Картой МИР, Visa или Mastercard сразу после оформления — откроется страница оплаты. Демонстрационная версия сайта: деньги не списываются.',
  installment:
    'Рассрочка через банк-партнёр на 6 или 12 месяцев. После заказа менеджер позвонит, поможет заполнить заявку; решение банка — в течение дня.',
  split:
    'Четыре равных платежа раз в две недели: первый — при оформлении, остальные списываются автоматически. Без процентов и переплат.',
};

/** Оплата (TECH.md §4.10, футер «Поддержка»). */
export function PaymentInfo() {
  return (
    <div className="prose-liora">
      <p>
        Выберите удобный способ при оформлении заказа. Стоимость заказа и доставки фиксируется в
        момент оформления и не меняется, даже если позже изменится цена в каталоге.
      </p>

      <h2>Способы оплаты</h2>
      {PAYMENT_METHODS.map((method) => (
        <section key={method} aria-labelledby={`pay-${method}`}>
          <h3 id={`pay-${method}`}>{PAYMENT_METHOD_LABELS[method].label}</h3>
          <p>{PAYMENT_DETAILS[method]}</p>
        </section>
      ))}

      <h2>Безопасность</h2>
      <p>
        Данные карты вы вводите на защищённой странице банка — {STORE.name} их не видит и не хранит.
        Неоплаченный онлайн-заказ можно оплатить позже: кнопка «Оплатить» есть на странице заказа и
        в разделе <Link href={ACCOUNT_ORDERS_PATH}>«Мои заказы»</Link>.
      </p>

      <h2>Чек и документы</h2>
      <p>
        Электронный чек приходит на email, указанный в заказе. Вместе с украшением вы получите бирку
        с пробой и сертификат подлинности — их стоит сохранить на время гарантии.
      </p>

      <h2>Подарочные сертификаты</h2>
      <p>
        Сертификатом {STORE.name} номиналом 5 000 или 10 000 ₽ можно оплатить покупку в бутике (
        {STORE.addressLines.join(', ')}). Срок действия — 12 месяцев с даты покупки.
      </p>
    </div>
  );
}
