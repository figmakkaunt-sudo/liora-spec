import 'server-only';

import type { IMailTransport, MailMessage } from '@/server/modules/mail/mail.transport';

type Print = (text: string) => void;

const printToConsole: Print = (text) => {
  // eslint-disable-next-line no-console -- MAIL_TRANSPORT=console выводит письмо в консоль сервера (TECH.md §4.8.6)
  console.info(text);
};

const RULE = '─'.repeat(64);

/**
 * Dev-транспорт: письмо не отправляется, а печатается в консоль сервера целиком —
 * с кодом, чтобы регистрацию можно было пройти без SMTP.
 */
export class ConsoleMailTransport implements IMailTransport {
  constructor(
    private readonly from: string,
    private readonly print: Print = printToConsole,
  ) {}

  send(message: MailMessage): Promise<void> {
    this.print(
      [
        RULE,
        'Письмо (MAIL_TRANSPORT=console — не отправлено, только вывод в консоль)',
        `От:   ${this.from}`,
        `Кому: ${message.to}`,
        `Тема: ${message.subject}`,
        RULE,
        message.text,
        RULE,
        `HTML-версия (${String(message.html.length)} знаков):`,
        message.html,
        RULE,
      ].join('\n'),
    );
    return Promise.resolve();
  }
}
