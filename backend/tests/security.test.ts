import { describe, expect, it } from 'vitest';
import { DEFAULT_ADMIN_PASSWORD, env, productionSecretProblems } from '../src/config/env.js';
import { readingMinutes } from '../src/lib/reading.js';

const strong = {
  ...env,
  JWT_ACCESS_SECRET: 'a'.repeat(20) + 'Q9f2Lx8vT1mZ0pR7sK3w',
  JWT_REFRESH_SECRET: 'b'.repeat(20) + 'H4nC6yE2uJ8gB5dW1qA0',
  ADMIN_PASSWORD: 'correct-horse-battery-staple',
  ANALYTICS_SALT: 'k2V9pX4mR7tQ1wZ8',
};

describe('productionSecretProblems', () => {
  it('accepts strong, distinct secrets', () => {
    expect(productionSecretProblems(strong)).toEqual([]);
  });

  it('flags every example value shipped in this repository', () => {
    const problems = productionSecretProblems({
      ...strong,
      JWT_ACCESS_SECRET: 'change-me-access-secret-at-least-32-characters-long',
      JWT_REFRESH_SECRET: 'CHANGE_ME_DIFFERENT_32_PLUS_CHARACTERS',
      ADMIN_PASSWORD: DEFAULT_ADMIN_PASSWORD,
      ANALYTICS_SALT: 'change-me-analytics-salt',
    });
    expect(problems).toEqual(['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'ADMIN_PASSWORD', 'ANALYTICS_SALT']);
  });

  it('flags short secrets, a short password and reused JWT secrets', () => {
    expect(productionSecretProblems({ ...strong, JWT_ACCESS_SECRET: 'short' })).toContain(
      'JWT_ACCESS_SECRET',
    );
    expect(productionSecretProblems({ ...strong, ADMIN_PASSWORD: 'Hunter2!' })).toContain('ADMIN_PASSWORD');
    expect(productionSecretProblems({ ...strong, JWT_REFRESH_SECRET: strong.JWT_ACCESS_SECRET })).toContain(
      'JWT secrets must differ',
    );
  });
});

describe('readingMinutes', () => {
  it('follows the length of the body', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes('word '.repeat(220))).toBe(1);
    expect(readingMinutes('word '.repeat(424))).toBe(2);
    expect(readingMinutes('word '.repeat(2000))).toBe(10);
  });
});
