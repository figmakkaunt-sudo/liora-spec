import 'server-only';

import type { IMailTransport } from '@/server/modules/mail/mail.transport';
import { orderConfirmationEmail } from '@/server/modules/mail/templates/order-confirmation.template';
import { orderStatusEmail } from '@/server/modules/mail/templates/order-status.template';
import {
  verificationCodeEmail,
  type VerificationCodeEmailParams,
} from '@/server/modules/mail/templates/verification-code.template';
import type { OrderDetailsDto } from '@/shared/dto/order.dto';

export interface IMailService {
  sendVerificationCode(params: VerificationCodeEmailParams & { to: string }): Promise<void>;
  /** «Ваш заказ LR-… принят» — на email из формы заказа */
  sendOrderConfirmation(order: OrderDetailsDto): Promise<void>;
  /** «Заказ LR-…: новый статус» — после смены статуса в админке */
  sendOrderStatusChanged(order: OrderDetailsDto): Promise<void>;
}

/** Письма магазина: шаблон → транспорт (SMTP mail.ru или консоль). */
export class MailService implements IMailService {
  constructor(private readonly transport: IMailTransport) {}

  async sendVerificationCode({
    to,
    ...params
  }: VerificationCodeEmailParams & { to: string }): Promise<void> {
    await this.transport.send({ to, ...verificationCodeEmail(params) });
  }

  async sendOrderConfirmation(order: OrderDetailsDto): Promise<void> {
    await this.transport.send({ to: order.customerEmail, ...orderConfirmationEmail(order) });
  }

  async sendOrderStatusChanged(order: OrderDetailsDto): Promise<void> {
    await this.transport.send({ to: order.customerEmail, ...orderStatusEmail(order) });
  }
}
