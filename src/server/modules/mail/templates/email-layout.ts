import 'server-only';

import {
  EMAIL_COLORS as C,
  EMAIL_FONTS,
  escapeHtml,
} from '@/server/modules/mail/templates/email-theme';
import { STORE } from '@/shared/constants/store';

/** Стили текста письма: инлайн, почтовые клиенты не понимают таблицы стилей */
export const EMAIL_TEXT = {
  body: `font-family:${EMAIL_FONTS.body};font-size:15px;line-height:1.6;color:${C.text};`,
  muted: `font-family:${EMAIL_FONTS.body};font-size:13px;line-height:1.5;color:${C['text-muted']};`,
  heading: `margin:0 0 16px;font-family:${EMAIL_FONTS.display};font-size:26px;font-weight:400;color:${C.text};`,
} as const;

/** Подпись в конце текстовой версии письма */
export const EMAIL_TEXT_SIGNATURE = ['—', `${STORE.name} · ${STORE.phone} · ${STORE.email}`];

/**
 * Рамка письма в фирменном стиле: логотип, тонкая линия, содержимое, контакты магазина.
 * Таблицы и инлайн-стили — так письмо одинаково выглядит в почтовых клиентах.
 * content — готовый HTML: пользовательские значения в нём уже экранированы.
 */
export function renderEmailLayout(title: string, content: string): string {
  return `<!doctype html>
<html lang="ru">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${C['surface-warm']};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C['surface-warm']};padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.bg};border:1px solid ${C.border};">
<tr><td align="center" style="padding:32px 32px 8px;">
<div style="font-family:${EMAIL_FONTS.body};font-size:24px;font-weight:300;letter-spacing:0.18em;color:${C.text};">LIORA</div>
<div style="font-family:${EMAIL_FONTS.body};font-size:10px;letter-spacing:0.08em;color:${C['text-muted']};">${escapeHtml(STORE.tagline)}</div>
</td></tr>
<tr><td style="padding:8px 32px 0;"><div style="height:1px;background:${C.border};line-height:1px;font-size:1px;">&nbsp;</div></td></tr>
${content}
<tr><td style="padding:20px 32px;border-top:1px solid ${C.border};${EMAIL_TEXT.muted}" align="center">
${escapeHtml(STORE.name)} · ${escapeHtml(STORE.phone)} · <a href="mailto:${escapeHtml(STORE.email)}" style="color:${C.link};">${escapeHtml(STORE.email)}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
