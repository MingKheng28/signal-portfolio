import { describe, expect, it } from 'vitest';
import { buildCsp, clerkFrontendApi } from '../src/lib/csp';

const directive = (csp: string, name: string) =>
  csp
    .split('; ')
    .find((d) => d.startsWith(`${name} `))
    ?.split(' ')
    .slice(1) ?? [];

describe('buildCsp', () => {
  it('allows only the API when no third party is configured', () => {
    const csp = buildCsp({ NEXT_PUBLIC_API_BASE_URL: 'https://api.example.com/api/v1' });
    expect(directive(csp, 'connect-src')).toEqual(["'self'", 'https://api.example.com']);
    expect(directive(csp, 'script-src')).toEqual(["'self'", "'unsafe-inline'"]);
    expect(directive(csp, 'object-src')).toEqual(["'none'"]);
    expect(directive(csp, 'frame-ancestors')).toEqual(["'self'"]);
    expect(csp).toContain('upgrade-insecure-requests');
  });

  it('adds the origins of configured analytics providers', () => {
    const csp = buildCsp({
      NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-TEST',
      NEXT_PUBLIC_PLAUSIBLE_DOMAIN: 'example.com',
      NEXT_PUBLIC_UMAMI_WEBSITE_ID: 'id',
      NEXT_PUBLIC_UMAMI_SRC: 'https://stats.example.com/script.js',
    });
    const script = directive(csp, 'script-src');
    expect(script).toContain('https://www.googletagmanager.com');
    expect(script).toContain('https://plausible.io');
    expect(script).toContain('https://stats.example.com');
  });

  it('keeps http local runs working and enables dev tooling only in dev', () => {
    const prod = buildCsp({});
    expect(prod).not.toContain('upgrade-insecure-requests');
    expect(prod).not.toContain('unsafe-eval');
    expect(directive(prod, 'connect-src')).toContain('http://localhost:4000');
    expect(buildCsp({}, { dev: true })).toContain("'unsafe-eval'");
  });

  it('gives a web-only deployment no API origin', () => {
    const csp = buildCsp({ NEXT_PUBLIC_OFFLINE_MODE: 'true' });
    expect(directive(csp, 'connect-src')).toEqual(["'self'"]);
    expect(csp).not.toContain('localhost');
    expect(csp).toContain('upgrade-insecure-requests');
  });

  it('reads the Clerk frontend API from the publishable key', () => {
    const key = `pk_test_${btoa('clerk.example.accounts.dev$')}`;
    expect(clerkFrontendApi(key)).toBe('https://clerk.example.accounts.dev');
    expect(clerkFrontendApi('')).toBeNull();
    expect(directive(buildCsp({ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: key }), 'frame-src')).toContain(
      'https://clerk.example.accounts.dev',
    );
  });
});
