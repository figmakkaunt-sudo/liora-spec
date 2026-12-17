import 'server-only';

import { formatDate } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import {
  EMAIL_TEXT,
  EMAIL_TEXT_SIGNATURE,
  renderEmailLayout,
} from '@/server/modules/mail/templates/email-layout';
import { EMAIL_COLORS as C, escapeHtml } from '@/server/modules/mail/templates/email-theme';
import {
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '@/shared/constants/labels';
import { STORE } from '@/shared/constants/store';
import type { OrderDetailsDto, OrderItemDto } from '@/shared/dto/order.dto';

type Row = { label: string; value: string; danger?: boolean };

/** Письмо «Ваш заказ LR-… принят» (TECH.md §4.7): состав, суммы, доставка и оплата. */
export function orderConfirmationEmail(order: OrderDetailsDto): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Ваш заказ ${order.number} принят`;
  const greeting = `Спасибо за заказ, ${order.customerName}!`;
  const lead = `Мы приняли заказ ${order.number} от ${formatDate(order.createdAt)} и скоро свяжемся с вами для подтверждения.`;
  const totals = totalRows(order);
  const details: Row[] = [
    {
      label: 'Доставка',
      value: `${DELIVERY_METHOD_LABELS[order.deliveryMethod]}: ${order.deliveryDescription}`,
    },
    {
      label: 'Оплата',
      value: `${PAYMENT_METHOD_LABELS[order.paymentMethod].label} — ${PAYMENT_STATUS_LABELS[order.paymentStatus].toLowerCase()}`,
    },
    { label: 'Получатель', value: `${order.customerName}, ${order.customerPhone}` },
    ...(order.comment ? [{ label: 'Комментарий', value: order.comment }] : []),
  ];

  const text = [
    `LIORA — ${STORE.tagline}`,
    '',
    greeting,
    '',
    lead,
    '',
    'Состав заказа:',
    ...order.items.map(
      (item) =>
        `  • ${itemTitle(item)} — ${String(item.quantity)} × ${formatPrice(item.unitPrice)} = ${formatPrice(item.lineTotal)}`,
    ),
    '',
    ...totals.map((row) => `${row.label}: ${row.value}`),
    '',
    ...details.map((row) => `${row.label}: ${row.value}`),
    '',
    ...EMAIL_TEXT_SIGNATURE,
  ].join('\n');

  const html = renderEmailLayout(
    subject,
    `<tr><td style="padding:28px 32px 0;">
<h1 style="${EMAIL_TEXT.heading}">${escapeHtml(greeting)}</h1>
<p style="margin:0 0 24px;${EMAIL_TEXT.body}">${escapeHtml(lead)}</p>
</td></tr>
<tr><td style="padding:0 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${order.items.map(itemRowHtml).join('\n')}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
${totals.map(totalRowHtml).join('\n')}
</table>
</td></tr>
<tr><td style="padding:24px 32px 32px;">
${details.map((row) => `<p style="margin:0 0 8px;${EMAIL_TEXT.body}"><span style="color:${C['text-muted']};">${escapeHtml(row.label)}:</span> ${escapeHtml(row.value)}</p>`).join('\n')}
<p style="margin:16px 0 0;${EMAIL_TEXT.muted}">Вопросы по заказу — по телефону ${escapeHtml(STORE.phone)} или ответом на это письмо. Назовите номер ${escapeHtml(order.number)}.</p>
</td></tr>`,
  );

  return { subject, html, text };
}

function itemTitle(item: OrderItemDto): string {
  return item.sizeLabel ? `${item.name}, размер ${item.sizeLabel}` : item.name;
}

function totalRows(order: OrderDetailsDto): Row[] {
  const { subtotal, discount, deliveryCost, total } = order.totals;
  return [
    { label: 'Сумма заказа', value: formatPrice(subtotal) },
    ...(discount > 0
      ? [{ label: 'Скидка', value: `− ${formatPrice(discount)}`, danger: true }]
      : []),
    {
      label: 'Стоимость доставки',
      value: deliveryCost === 0 ? 'бесплатно' : formatPrice(deliveryCost),
    },
    { label: 'Итого', value: formatPrice(total) },
  ];
}

function itemRowHtml(item: OrderItemDto): string {
  const cell = `padding:10px 0;border-bottom:1px solid ${C.border};vertical-align:top;`;
  return `<tr>
<td style="${cell}${EMAIL_TEXT.body}">${escapeHtml(itemTitle(item))}<br><span style="${EMAIL_TEXT.muted}">Артикул: ${escapeHtml(item.sku)} · ${String(item.quantity)} × ${escapeHtml(formatPrice(item.unitPrice))}</span></td>
<td align="right" style="${cell}${EMAIL_TEXT.body}white-space:nowrap;padding-left:16px;">${escapeHtml(formatPrice(item.lineTotal))}</td>
</tr>`;
}

function totalRowHtml(row: Row, index: number, rows: readonly Row[]): string {
  const isTotal = index === rows.length - 1;
  const style = `${EMAIL_TEXT.body}padding:${isTotal ? '10px' : '2px'} 0 0;${isTotal ? 'font-size:18px;' : ''}`;
  // скидка — цветом ссылки: --color-danger на белом впритык к 4.5:1, в письме шрифт мельче
  const color = row.danger ? `color:${C.link};` : '';
  return `<tr><td style="${style}">${escapeHtml(row.label)}</td><td align="right" style="${style}${color}white-space:nowrap;">${escapeHtml(row.value)}</td></tr>`;
}
