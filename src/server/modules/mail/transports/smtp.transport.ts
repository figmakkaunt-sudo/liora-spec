import 'server-only';

import nodemailer from 'nodemailer';

import type { IMailTransport, MailMessage } from '@/server/modules/mail/mail.transport';

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  /** Пароль для внешнего приложения mail.ru — не пароль от ящика */
  password: string;
  /** Должен совпадать с user — иначе mail.ru отклонит письмо */
  from: string;
};

type SendMail = (message: {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}) => Promise<unknown>;

type CreateTransport = (options: {
  host: string;
  port: number;
  secure: boolean;
  auth: { user: string; pass: string };
}) => { sendMail: SendMail };

/**
 * Отправка через SMTP mail.ru (TECH.md §4.8.6): smtp.mail.ru:465, SSL.
 * Фабрика nodemailer подменяется в тестах — сеть и реальный SMTP не используются.
 */
export class SmtpMailTransport implements IMailTransport {
  private readonly transporter: { sendMail: SendMail };

  constructor(
    private readonly config: SmtpConfig,
    createTransport: CreateTransport = (options) => nodemailer.createTransport(options),
  ) {
    this.transporter = createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.password },
    });
  }

  async send(message: MailMessage): Promise<void> {
    await this.transporter.sendMail({
      from: this.config.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  }
}
