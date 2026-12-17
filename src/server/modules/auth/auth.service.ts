import 'server-only';

import { MINUTE_MS, type IClock } from '@/server/core/clock';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  RateLimitedError,
  UnauthorizedError,
  ValidationError,
} from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { IRateLimiter, RateRule } from '@/server/core/rate-limiter';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import type { User, UserProfileUpdate } from '@/server/modules/auth/auth.types';
import type { IPasswordHasher } from '@/server/modules/auth/password-hasher';
import type { ISessionRepository } from '@/server/modules/auth/session.repository';
import { UserMapper } from '@/server/modules/auth/user.mapper';
import type { IUserRepository } from '@/server/modules/auth/user.repository';
import type { VerificationCodeService } from '@/server/modules/auth/verification-code.service';
import type { VerificationPurpose } from '@/shared/constants/auth';
import type { SessionUserDto } from '@/shared/dto/user.dto';

/** Не больше 10 попыток входа в минуту на пару IP + email (TECH.md §9.10) */
export const LOGIN_RULE: RateRule = { limit: 10, windowMs: MINUTE_MS };

const INVALID_CREDENTIALS = 'Неверный email или пароль';

export type LoginResult =
  | { status: 'signed_in'; user: SessionUserDto }
  /** Пароль верный, но email не подтверждён — форма предлагает отправить код */
  | { status: 'email_not_verified'; email: string };

/** Регистрация, подтверждение email, вход, восстановление и смена пароля (TECH.md §4.8). */
export class AuthService {
  /** Хэш для выравнивания времени ответа, когда email не найден */
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly users: IUserRepository,
    private readonly sessions: Pick<ISessionRepository, 'deleteByUser'>,
    private readonly codes: VerificationCodeService,
    private readonly hasher: IPasswordHasher,
    private readonly clock: IClock,
    private readonly limiter: IRateLimiter,
    private readonly uow: IUnitOfWork,
    private readonly logger: ILogger,
  ) {}

  /**
   * Регистрация (§4.8.1). Подтверждённый (или заблокированный) email — ошибка; неподтверждённый —
   * новые имя и пароль и код заново. Если прошлый код отправлен меньше минуты назад,
   * новое письмо не отправляется: прежний код ещё действует.
   */
  async register(input: { firstName: string; email: string; password: string }): Promise<void> {
    const existing = this.users.findByEmail(input.email);
    if (existing && existing.status !== 'pending') {
      throw new ConflictError('Email уже зарегистрирован');
    }
    const passwordHash = await this.hasher.hash(input.password);
    const user = existing
      ? this.users.updatePendingRegistration(existing.id, {
          firstName: input.firstName,
          passwordHash,
        })
      : this.users.create({
          email: input.email,
          firstName: input.firstName,
          passwordHash,
          role: 'customer',
          status: 'pending',
        });

    if (this.codes.cooldownSeconds(user.id, 'register') === 0) {
      await this.codes.issue(user, 'register');
    }
  }

  /**
   * Секунд до повторной отправки кода регистрации — для таймера на странице подтверждения.
   * Для сброса пароля такого метода нет намеренно: таймер выдал бы, существует ли аккаунт.
   */
  registrationCooldownSeconds(email: string): number {
    const user = this.users.findByEmail(email);
    return user ? this.codes.cooldownSeconds(user.id, 'register') : 0;
  }

  /** «Отправить код повторно» на странице подтверждения: не раньше чем через 60 секунд. */
  async resendRegistrationCode(email: string): Promise<void> {
    const user = this.users.findByEmail(email);
    if (!user) throw new NotFoundError('Аккаунт не найден — зарегистрируйтесь заново');
    if (user.status !== 'pending') throw new ConflictError('Email уже подтверждён — войдите');
    this.ensureCooldownPassed(user, 'register');
    await this.codes.issue(user, 'register');
  }

  /**
   * «Подтвердить email» со страницы входа: код отправляется, если прошла пауза; иначе
   * пользователь вводит уже отправленный (он ещё действует).
   */
  async sendRegistrationCodeIfDue(email: string): Promise<void> {
    const user = this.users.findByEmail(email);
    if (user?.status !== 'pending') return;
    if (this.codes.cooldownSeconds(user.id, 'register') === 0) {
      await this.codes.issue(user, 'register');
    }
  }

  /** Подтверждение email кодом (§4.8.2): аккаунт становится активным. */
  verifyEmail(email: string, code: string): SessionUserDto {
    const user = this.users.findByEmail(email);
    if (user?.status === 'active') throw new ConflictError('Email уже подтверждён — войдите');
    if (user?.status !== 'pending') {
      throw new ValidationError('Код недействителен. Запросите новый', {
        code: ['Код недействителен. Запросите новый'],
      });
    }
    const verified = this.codes.check(user.id, 'register', code);
    const activated = this.uow.run(() => {
      this.codes.consume(verified);
      return this.users.activate(user.id, this.clock.now());
    });
    return UserMapper.toSessionUser(activated);
  }

  /**
   * Вход (§4.8.3). Неизвестный email и неверный пароль — одно сообщение и одинаковое время
   * ответа; статус аккаунта раскрывается только при верном пароле.
   */
  async login(
    input: { email: string; password: string },
    meta: { ip: string },
  ): Promise<LoginResult> {
    const decision = this.limiter.consume(`login:${meta.ip}:${input.email}`, LOGIN_RULE);
    if (!decision.allowed) {
      throw new RateLimitedError('Слишком много попыток входа. Подождите минуту');
    }

    const user = this.users.findByEmail(input.email);
    const valid = user
      ? await this.hasher.verify(user.passwordHash, input.password)
      : await this.verifyDummy(input.password);
    if (!user || !valid) throw new UnauthorizedError(INVALID_CREDENTIALS);

    if (user.status === 'blocked') throw new ForbiddenError('Аккаунт заблокирован');
    if (user.status === 'pending') return { status: 'email_not_verified', email: user.email };
    return { status: 'signed_in', user: UserMapper.toSessionUser(user) };
  }

  /**
   * Запрос кода для сброса пароля (§4.8.4). Ответ всегда одинаковый — наличие аккаунта
   * не раскрывается, поэтому сбои здесь только логируются.
   */
  async requestPasswordReset(email: string): Promise<void> {
    const user = this.users.findByEmail(email);
    if (user?.status !== 'active') return;
    if (this.codes.cooldownSeconds(user.id, 'password_reset') > 0) return;
    try {
      await this.codes.issue(user, 'password_reset');
    } catch (error) {
      this.logger.warn('Код для сброса пароля не отправлен', error);
    }
  }

  /** Новый пароль по коду из письма; все сессии пользователя удаляются (§4.8.4, §9.3). */
  async resetPassword(input: {
    email: string;
    code: string;
    password: string;
  }): Promise<SessionUserDto> {
    const user = this.users.findByEmail(input.email);
    if (user?.status !== 'active') {
      throw new ValidationError('Код недействителен. Запросите новый', {
        code: ['Код недействителен. Запросите новый'],
      });
    }
    const verified = this.codes.check(user.id, 'password_reset', input.code);
    const passwordHash = await this.hasher.hash(input.password);
    this.uow.run(() => {
      this.codes.consume(verified);
      this.users.updatePassword(user.id, passwordHash);
      this.sessions.deleteByUser(user.id);
    });
    return UserMapper.toSessionUser(user);
  }

  /** Смена пароля в ЛК: нужен текущий; все сессии удаляются — текущую action создаёт заново. */
  async changePassword(
    userId: number,
    input: { currentPassword: string; password: string },
  ): Promise<void> {
    const user = this.requireActiveUser(userId);
    if (!(await this.hasher.verify(user.passwordHash, input.currentPassword))) {
      throw new ValidationError('Неверный текущий пароль', {
        currentPassword: ['Неверный текущий пароль'],
      });
    }
    const passwordHash = await this.hasher.hash(input.password);
    this.uow.run(() => {
      this.users.updatePassword(user.id, passwordHash);
      this.sessions.deleteByUser(user.id);
    });
  }

  updateProfile(userId: number, data: UserProfileUpdate): SessionUserDto {
    this.requireActiveUser(userId);
    return UserMapper.toSessionUser(this.users.updateProfile(userId, data));
  }

  private requireActiveUser(userId: number): User {
    const user = this.users.findById(userId);
    if (user?.status !== 'active') throw new UnauthorizedError();
    return user;
  }

  private ensureCooldownPassed(user: User, purpose: VerificationPurpose): void {
    const seconds = this.codes.cooldownSeconds(user.id, purpose);
    if (seconds > 0) {
      throw new RateLimitedError(`Отправить код повторно можно через ${String(seconds)} с`);
    }
  }

  private async verifyDummy(password: string): Promise<false> {
    this.dummyHash ??= this.hasher.hash('liora-timing-equalizer');
    await this.hasher.verify(await this.dummyHash, password);
    return false;
  }
}
