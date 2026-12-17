import 'server-only';

import { formatDate } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import {
  EMAIL_TEXT,
  EMAIL_TEXT_SIGNATURE,
  renderEmailLayout,
} from '@/server/modules/mail/templates/email-layout';
import { escapeHtml } from '@/server/modules/mail/templates/email-theme';
import { DELIVERY_METHOD_LABELS, ORDER_STATUS_LABELS } from '@/shared/constants/labels';
import type { OrderStatus } from '@/shared/constants/orders';
import { STORE } from '@/shared/constants/store';
import type { OrderDetailsDto } from '@/shared/dto/order.dto';

/** Что означает новый статус для покупателя */
function statusLead(order: OrderDetailsDto): Record<OrderStatus, string> {
  const delivery = `${DELIVERY_METHOD_LABELS[order.deliveryMethod]}: ${order.deliveryDescription}.`;
  return {
    new: 'Мы получили ваш заказ и скоро свяжемся с вами для подтверждения.',
    confirmed: 'Мы подтвердили заказ и начинаем его готовить.',
    assembling: 'Заказ собирается: проверяем и бережно упаковываем украшения.',
    shipped: `Заказ передан в доставку. ${delivery}`,
    delivered: 'Заказ доставлен. Спасибо, что выбрали LIORA! Будем рады вашему отзыву.',
    cancelled:
      order.paymentStatus === 'refunded'
        ? 'Заказ отменён. Оплата будет возвращена тем же способом, которым вы платили.'
        : 'Заказ отменён. Если это ошибка — позвоните нам, и мы всё исправим.',
  };
}

/** Письмо «Заказ LR-…: новый статус» (TECH.md §4.11.3, опционально — сделано по решению заказчика). */
export function orderStatusEmail(order: OrderDetailsDto): {
  subject: string;
  html: string;
  text: string;
} {
  const status = ORDER_STATUS_LABELS[order.status];
  const subject = `Заказ ${order.number}: ${status.toLowerCase()}`;
  const greeting = `${order.customerName}, статус вашего заказа изменён`;
  const summary = `Заказ ${order.number} от ${formatDate(order.createdAt)} — ${formatPrice(order.totals.total)}`;
  const lead = statusLead(order)[order.status];
  const contact = `Вопросы по заказу — по телефону ${STORE.phone} или ответом на это письмо. Назовите номер ${order.number}.`;

  const text = [
    `LIORA — ${STORE.tagline}`,
    '',
    greeting,
    '',
    `Новый статус: ${status}`,
    lead,
    '',
    summary,
    '',
    contact,
    '',
    ...EMAIL_TEXT_SIGNATURE,
  ].join('\n');

  const html = renderEmailLayout(
    subject,
    `<tr><td style="padding:28px 32px 32px;">
<h1 style="${EMAIL_TEXT.heading}">${escapeHtml(greeting)}</h1>
<p style="margin:0 0 8px;${EMAIL_TEXT.body}">Новый статус: <strong style="font-weight:500;">${escapeHtml(status)}</strong></p>
<p style="margin:0 0 24px;${EMAIL_TEXT.body}">${escapeHtml(lead)}</p>
<p style="margin:0 0 16px;${EMAIL_TEXT.body}">${escapeHtml(summary)}</p>
<p style="margin:0;${EMAIL_TEXT.muted}">${escapeHtml(contact)}</p>
</td></tr>`,
  );

  return { subject, html, text };
}
