import 'server-only';

import {
  EMAIL_TEXT,
  EMAIL_TEXT_SIGNATURE,
  renderEmailLayout,
} from '@/server/modules/mail/templates/email-layout';
import {
  EMAIL_COLORS as C,
  EMAIL_FONTS,
  escapeHtml,
} from '@/server/modules/mail/templates/email-theme';
import { VERIFICATION_CODE_TTL_MINUTES, type VerificationPurpose } from '@/shared/constants/auth';
import { STORE } from '@/shared/constants/store';

export type VerificationCodeEmailParams = {
  name: string;
  code: string;
  purpose: VerificationPurpose;
};

const COPY: Readonly<
  Record<VerificationPurpose, { subject: string; lead: string; ignore: string }>
> = {
  register: {
    subject: 'Код подтверждения LIORA',
    lead: 'Чтобы завершить регистрацию в LIORA, введите этот код на странице подтверждения:',
    ignore: 'Если вы не регистрировались на сайте LIORA, просто проигнорируйте это письмо.',
  },
  password_reset: {
    subject: 'Код для восстановления пароля LIORA',
    lead: 'Чтобы задать новый пароль, введите этот код на странице восстановления:',
    ignore:
      'Если вы не запрашивали восстановление пароля, ничего не делайте — пароль не изменится.',
  },
};

/** Письмо с 6-значным кодом в фирменном стиле (TECH.md §4.8.1): HTML и текстовая версия. */
export function verificationCodeEmail(params: VerificationCodeEmailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const copy = COPY[params.purpose];
  const validity = `Код действует ${String(VERIFICATION_CODE_TTL_MINUTES)} минут.`;
  const greeting = `Здравствуйте, ${params.name}!`;

  const text = [
    `LIORA — ${STORE.tagline}`,
    '',
    greeting,
    '',
    copy.lead,
    '',
    `    ${params.code}`,
    '',
    validity,
    copy.ignore,
    '',
    ...EMAIL_TEXT_SIGNATURE,
  ].join('\n');

  return { subject: copy.subject, text, html: renderHtml(params.code, greeting, copy, validity) };
}

function renderHtml(
  code: string,
  greeting: string,
  copy: { subject: string; lead: string; ignore: string },
  validity: string,
): string {
  return renderEmailLayout(
    copy.subject,
    `<tr><td style="padding:28px 32px 0;">
<h1 style="${EMAIL_TEXT.heading}">${escapeHtml(greeting)}</h1>
<p style="margin:0 0 20px;${EMAIL_TEXT.body}">${escapeHtml(copy.lead)}</p>
</td></tr>
<tr><td align="center" style="padding:0 32px;">
<div style="display:inline-block;padding:14px 28px;border:1px solid ${C.accent};border-radius:999px;background:${C['accent-soft']};font-family:${EMAIL_FONTS.display};font-size:34px;letter-spacing:0.3em;color:${C.text};">${escapeHtml(code)}</div>
</td></tr>
<tr><td style="padding:24px 32px 32px;">
<p style="margin:0 0 8px;${EMAIL_TEXT.body}">${escapeHtml(validity)}</p>
<p style="margin:0;${EMAIL_TEXT.muted}">${escapeHtml(copy.ignore)}</p>
</td></tr>`,
  );
}
