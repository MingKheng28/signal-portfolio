/**
 * Content-Security-Policy for the web app, built from the same env that decides
 * which third parties load. Only providers that are configured get an origin.
 *
 * Scripts keep 'unsafe-inline': the theme and intro scripts run before first
 * paint and Next streams inline bootstrap scripts. Nonces would force every
 * page to render per request. The policy still blocks foreign script origins,
 * plugins, framing by other sites, form posts elsewhere and <base> hijacking.
 */
type Env = Record<string, string | undefined>;

const originOf = (url: string | undefined) => {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/** A Clerk publishable key is pk_(test|live)_ + base64("<frontend api host>$"). */
export function clerkFrontendApi(key: string | undefined) {
  const encoded = key?.split('_')[2];
  if (!encoded) return null;
  try {
    const host = atob(encoded).replace(/\$$/, '');
    return /^[a-z0-9.-]+$/i.test(host) ? `https://${host}` : null;
  } catch {
    return null;
  }
}

export function buildCsp(env: Env, { dev = false }: { dev?: boolean } = {}) {
  // A web-only deployment never talks to the API, so it gets no origin.
  const api =
    env.NEXT_PUBLIC_OFFLINE_MODE === 'true'
      ? null
      : originOf(env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1');
  const clerk = clerkFrontendApi(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const umami = originOf(env.NEXT_PUBLIC_UMAMI_SRC);

  const script = ["'self'", "'unsafe-inline'"];
  const connect = ["'self'"];
  const frame = ["'self'"];
  if (api) connect.push(api);
  if (env.NEXT_PUBLIC_GA_MEASUREMENT_ID) {
    script.push('https://www.googletagmanager.com');
    connect.push(
      'https://www.googletagmanager.com',
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
    );
  }
  if (env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN) {
    script.push('https://plausible.io');
    connect.push('https://plausible.io');
  }
  if (umami && env.NEXT_PUBLIC_UMAMI_WEBSITE_ID) {
    script.push(umami);
    connect.push(umami);
  }
  if (env.NEXT_PUBLIC_CLARITY_PROJECT_ID) {
    script.push('https://www.clarity.ms', 'https://*.clarity.ms');
    connect.push('https://*.clarity.ms');
  }
  if (env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    connect.push('https://*.api.sanity.io', 'https://*.apicdn.sanity.io');
  }
  if (clerk) {
    script.push(clerk, 'https://challenges.cloudflare.com');
    connect.push(clerk);
    frame.push(clerk, 'https://challenges.cloudflare.com');
  }
  if (dev) {
    // React's dev build evaluates code, and hot reload talks over a websocket.
    script.push("'unsafe-eval'");
    connect.push('ws:', 'wss:');
  }

  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': script,
    'style-src': ["'self'", "'unsafe-inline'"],
    // Media can come from the API, S3 or a CDN, and articles may embed remote images.
    'img-src': ["'self'", 'data:', 'blob:', 'https:', ...(api ? [api] : [])],
    'font-src': ["'self'", 'data:'],
    'connect-src': connect,
    'frame-src': frame,
    'worker-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'self'"],
  };
  const policy = Object.entries(directives).map(
    ([name, values]) => `${name} ${[...new Set(values)].join(' ')}`,
  );
  // Upgrading would break a local production run against an http API.
  if (!dev && (!api || api.startsWith('https:'))) policy.push('upgrade-insecure-requests');
  return policy.join('; ');
}
