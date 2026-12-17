import 'server-only';

import type { IClock } from '@/server/core/clock';

export type RateRule = { limit: number; windowMs: number };
export type RateDecision = { allowed: true } | { allowed: false; retryAfterMs: number };

export interface IRateLimiter {
  /** Учитывает попытку по ключу; если лимит исчерпан — попытка не засчитывается. */
  consume(key: string, rule: RateRule): RateDecision;
}

const SWEEP_THRESHOLD = 10_000;

/**
 * Скользящее окно в памяти процесса (TECH.md §9.10: для макета хранилища в памяти достаточно).
 * После перезапуска сервера счётчики обнуляются.
 */
export class InMemoryRateLimiter implements IRateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly clock: IClock) {}

  consume(key: string, rule: RateRule): RateDecision {
    const now = this.clock.now().getTime();
    const recent = (this.hits.get(key) ?? []).filter((time) => time > now - rule.windowMs);

    if (recent.length >= rule.limit) {
      this.hits.set(key, recent);
      const oldest = recent[0] ?? now;
      return { allowed: false, retryAfterMs: oldest + rule.windowMs - now };
    }

    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > SWEEP_THRESHOLD) this.sweep(now, rule.windowMs);
    return { allowed: true };
  }

  /** Не даёт карте расти бесконечно: ключи без свежих попыток удаляются. */
  private sweep(now: number, windowMs: number): void {
    for (const [key, times] of this.hits) {
      if (times.every((time) => time <= now - windowMs)) this.hits.delete(key);
    }
  }
}
