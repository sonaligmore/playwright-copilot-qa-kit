import { randomBytes } from 'node:crypto';

function randomSuffix(): string {
  return `${Date.now()}-${randomBytes(3).toString('hex')}`;
}

export function uniqueEmail(prefix = 'user'): string {
  return `${prefix}+${randomSuffix()}@example.com`;
}

/** Meets the common rule set: capital letter, number and special character. */
export function validPassword(): string {
  return `Aa1!${randomBytes(4).toString('hex')}`;
}
