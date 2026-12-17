import 'server-only';

import argon2 from 'argon2';

export interface IPasswordHasher {
  hash(password: string): Promise<string>;
  /** false и для неверного пароля, и для повреждённого хэша */
  verify(hash: string, password: string): Promise<boolean>;
}

/** argon2id с параметрами библиотеки по умолчанию (TECH.md §9.1). */
export class Argon2PasswordHasher implements IPasswordHasher {
  hash(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  async verify(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }
}
