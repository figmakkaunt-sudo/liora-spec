import 'server-only';

import { addMs, MINUTE_MS, type IClock } from '@/server/core/clock';
import { hashesEqual, sha256, type ICodeGenerator } from '@/server/core/crypto';
import { AppError, RateLimitedError, ValidationError } from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { IRateLimiter, RateRule } from '@/server/core/rate-limiter';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import type { User, VerificationCode } from '@/server/modules/auth/auth.types';
import type { IVerificationCodeRepository } from '@/server/modules/auth/verification-code.repository';
import type { IMailService } from '@/server/modules/mail/mail.service';
import {
  RESEND_COOLDOWN_SECONDS,
  VERIFICATION_CODE_LENGTH,
  VERIFICATION_CODE_TTL_MINUTES,
  VERIFICATION_MAX_ATTEMPTS,
  type VerificationPurpose,
} from '@/shared/constants/auth';
import { pluralize } from '@/lib/pluralize';

/** Не больше 5 писем с кодом в час на один email (TECH.md §9.10) */
export const CODE_SEND_RULE: RateRule = { limit: 5, windowMs: 60 * MINUTE_MS };

/** Письмо не ушло: пользователь может запросить код снова сразу. */
export class MailDeliveryError extends AppError {
  override readonly code = 'INTERNAL';

  constructor() {
    super('Не удалось отправить письмо с кодом. Попробуйте ещё раз через минуту');
  }
}

/** Ошибка кода — у поля «код» формы, чтобы пользователь видел её рядом с ячейками. */
function codeError(message: string): ValidationError {
  return new ValidationError(message, { code: [message] });
}

/**
 * Жизненный цикл кодов подтверждения (TECH.md §4.8.2, §9.2): криптостойкий код,
 * в БД — только SHA-256, 10 минут, не больше 5 попыток, повтор — через 60 секунд,
 * одноразовость, новый код аннулирует прежние.
 */
export class VerificationCodeService {
  constructor(
    private readonly codes: IVerificationCodeRepository,
    private readonly generator: ICodeGenerator,
    private readonly mail: IMailService,
    private readonly clock: IClock,
    private readonly limiter: IRateLimiter,
    private readonly uow: IUnitOfWork,
    private readonly logger: ILogger,
  ) {}

  /** Секунд до разрешения повторной отправки; 0 — можно отправлять. */
  cooldownSeconds(userId: number, purpose: VerificationPurpose): number {
    const latest = this.codes.findLatest(userId, purpose);
    if (!latest) return 0;
    const elapsedMs = this.clock.now().getTime() - latest.createdAt.getTime();
    return Math.max(0, Math.ceil((RESEND_COOLDOWN_SECONDS * 1000 - elapsedMs) / 1000));
  }

  /** Выдаёт новый код и отправляет письмо. Прежние коды того же назначения аннулируются. */
  async issue(user: User, purpose: VerificationPurpose): Promise<void> {
    const decision = this.limiter.consume(`code:${user.email.toLowerCase()}`, CODE_SEND_RULE);
    if (!decision.allowed) {
      const minutes = Math.ceil(decision.retryAfterMs / MINUTE_MS);
      throw new RateLimitedError(
        `Слишком много писем с кодом. Попробуйте через ${String(minutes)} ${pluralize(minutes, ['минуту', 'минуты', 'минут'])}`,
      );
    }

    const code = this.generator.generate(VERIFICATION_CODE_LENGTH);
    const now = this.clock.now();
    const issued = this.uow.run(() => {
      this.codes.consumeAll(user.id, purpose, now);
      return this.codes.create({
        userId: user.id,
        purpose,
        codeHash: sha256(code),
        expiresAt: addMs(now, VERIFICATION_CODE_TTL_MINUTES * MINUTE_MS),
        createdAt: now,
      });
    });

    try {
      await this.mail.sendVerificationCode({ to: user.email, name: user.firstName, code, purpose });
    } catch (error) {
      // без письма код бесполезен и не должен держать паузу перед повторной отправкой
      this.codes.delete(issued.id);
      this.logger.error(`Не удалось отправить письмо с кодом (${purpose})`, error);
      throw new MailDeliveryError();
    }
  }

  /**
   * Проверяет код. Неверный — тратит попытку (после пятой код аннулируется), просроченный —
   * аннулируется. Успешная проверка код не гасит: это делает consume в одной транзакции
   * с изменением пользователя.
   */
  check(userId: number, purpose: VerificationPurpose, code: string): VerificationCode {
    const active = this.codes.findActive(userId, purpose);
    if (!active) throw codeError('Код недействителен. Запросите новый');

    const now = this.clock.now();
    if (active.expiresAt.getTime() <= now.getTime()) {
      this.codes.consume(active.id, now);
      throw codeError('Срок действия кода истёк. Запросите новый');
    }
    if (active.attempts >= VERIFICATION_MAX_ATTEMPTS) {
      this.codes.consume(active.id, now);
      throw codeError('Попытки закончились. Запросите новый код');
    }

    if (!hashesEqual(active.codeHash, sha256(code))) {
      const attempts = this.codes.incrementAttempts(active.id);
      const left = VERIFICATION_MAX_ATTEMPTS - attempts;
      if (left <= 0) {
        this.codes.consume(active.id, now);
        throw codeError('Неверный код. Попытки закончились — запросите новый код');
      }
      throw codeError(
        `Неверный код. ${pluralize(left, ['Осталась', 'Осталось', 'Осталось'])} ${String(left)} ${pluralize(left, ['попытка', 'попытки', 'попыток'])}`,
      );
    }
    return active;
  }

  consume(code: VerificationCode): void {
    this.codes.consume(code.id, this.clock.now());
  }
}
