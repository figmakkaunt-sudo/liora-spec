import 'server-only';

export type MailMessage = {
  to: string;
  subject: string;
  /** Текстовая версия — для клиентов без HTML и для консоли в dev */
  text: string;
  html: string;
};

/** Способ доставки письма: SMTP mail.ru или консоль сервера (TECH.md §4.8.6). */
export interface IMailTransport {
  send(message: MailMessage): Promise<void>;
}
