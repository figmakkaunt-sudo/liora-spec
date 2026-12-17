import Link from 'next/link';

import { ContentTable } from '@/components/shop/content/content-table';
import { formatPrice } from '@/lib/format-price';
import { CITY_NAMES } from '@/shared/constants/cities';
import { DELIVERY_METHOD_LABELS } from '@/shared/constants/labels';
import { ACCOUNT_ORDERS_PATH, infoPath } from '@/shared/constants/navigation';
import {
  DELIVERY_METHODS,
  DELIVERY_TARIFFS,
  FREE_DELIVERY_THRESHOLD,
  type DeliveryMethod,
} from '@/shared/constants/orders';
import { STORE } from '@/shared/constants/store';

/** Сроки и детали по способам доставки; стоимость — из тарифов чекаута (DELIVERY_TARIFFS) */
const DELIVERY_TERMS: Readonly<Record<DeliveryMethod, { term: string; details: string }>> = {
  cdek_pickup: {
    term: '2–5 рабочих дней',
    details: 'Выберите пункт выдачи при оформлении — придёт SMS с кодом получения.',
  },
  courier: {
    term: 'По Москве — на следующий день, в другие города — 2–4 рабочих дня',
    details: 'Курьер позвонит за час до приезда и передаст заказ лично получателю.',
  },
  russian_post: {
    term: '5–12 рабочих дней',
    details: 'Нужен почтовый индекс; посылку выдают в отделении по паспорту.',
  },
  store_pickup: {
    term: 'На следующий день после подтверждения',
    details: `Бутик ${STORE.name}: ${STORE.addressLines.join(', ')}. Мы напишем, когда заказ будет готов.`,
  },
};

const tariff = (method: DeliveryMethod) =>
  DELIVERY_TARIFFS[method] === 0 ? 'Бесплатно' : formatPrice(DELIVERY_TARIFFS[method]);

/** Доставка и возврат (TECH.md §4.10, футер «Поддержка»). */
export function DeliveryInfo() {
  return (
    <div className="prose-liora">
      <p>
        Доставляем украшения {STORE.name} по России. Каждое изделие едет в фирменной шкатулке, а при
        заказе от <strong>{formatPrice(FREE_DELIVERY_THRESHOLD)}</strong> (с учётом скидки) доставка
        любым способом бесплатна.
      </p>

      <h2>Способы и сроки</h2>
      <ContentTable
        caption={`Стоимость — для заказа до ${formatPrice(FREE_DELIVERY_THRESHOLD)}`}
        head={['Способ', 'Стоимость', 'Срок']}
        rows={DELIVERY_METHODS.map((method) => ({
          key: method,
          cells: [
            <span key="label" className="flex flex-col gap-0.5">
              <span>{DELIVERY_METHOD_LABELS[method]}</span>
              <span className="text-caption text-text-muted">{DELIVERY_TERMS[method].details}</span>
            </span>,
            <span key="cost" className="whitespace-nowrap">
              {tariff(method)}
            </span>,
            DELIVERY_TERMS[method].term,
          ],
        }))}
      />
      <p className="text-caption text-text-muted">
        Сроки считаются со дня, когда менеджер подтвердил заказ; в праздники доставка может занять
        на 1–2 дня больше.
      </p>

      <h2>Куда доставляем</h2>
      <p>Сейчас доставка работает в {CITY_NAMES.length} городах:</p>
      <ul className="columns-2 sm:columns-3">
        {CITY_NAMES.map((city) => (
          <li key={city}>{city}</li>
        ))}
      </ul>
      <p>Если вашего города нет в списке, напишите нам — подскажем, как получить заказ.</p>

      <h2>Как следить за заказом</h2>
      <p>
        После оформления придёт письмо с номером заказа, а затем — письмо при каждой смене статуса:
        «Подтверждён», «Собирается», «Отправлен», «Доставлен». Если вы оформили заказ из личного
        кабинета, история статусов есть в разделе{' '}
        <Link href={ACCOUNT_ORDERS_PATH}>«Мои заказы»</Link>.
      </p>
      <p>
        Ювелирные изделия выдаются только получателю, указанному в заказе. При получении проверьте
        целостность шкатулки и пломбы.
      </p>

      <h2>Возврат и обмен</h2>
      <p>
        Украшение, купленное на сайте, можно вернуть в течение <strong>7 дней</strong> после
        получения, если вы его не носили: сохранены товарный вид, бирка с пробой и пломба. Это право
        покупателя при дистанционной покупке (ст. 26.1 Закона «О защите прав потребителей»).
      </p>
      <ol>
        <li>
          Напишите на <a href={`mailto:${STORE.email}`}>{STORE.email}</a> или позвоните по телефону{' '}
          <a href={STORE.phoneHref}>{STORE.phone}</a>, назовите номер заказа.
        </li>
        <li>Привезите украшение в бутик или отправьте через СДЭК — менеджер пришлёт адрес.</li>
        <li>
          Мы проверим изделие и вернём деньги тем же способом, которым вы платили, не позднее 10
          дней. Стоимость обратной пересылки не возмещается.
        </li>
      </ol>
      <p>
        Обменять украшение на другой размер можно в те же 7 дней: оформим новый заказ и учтём
        оплату. Если в изделии обнаружился производственный дефект, действует{' '}
        <Link href={infoPath('warranty')}>гарантия 12 месяцев</Link>.
      </p>
    </div>
  );
}
