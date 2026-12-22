'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Activity, LogOut, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { API_ENABLED, clientApi, setAccessTokenRefresher } from '@/lib/data';
import { useLocale } from '@/lib/i18n';

export interface Session {
  accessToken: string;
  user: { id: string; email: string; name: string; role: string };
}

const TOKEN_KEY = 'signal-token';

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(TOKEN_KEY);
    if (raw) {
      try {
        setSession(JSON.parse(raw) as Session);
      } catch {
        window.localStorage.removeItem(TOKEN_KEY);
      }
    }
    setReady(true);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const data = await clientApi<Session>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    window.localStorage.setItem(TOKEN_KEY, JSON.stringify(data));
    setSession(data);
    return data;
  }, []);

  const signOut = useCallback(async () => {
    await clientApi('/auth/logout', { method: 'POST' }).catch(() => undefined);
    window.localStorage.removeItem(TOKEN_KEY);
    setSession(null);
  }, []);

  // The refresh token rotates on every use, so parallel 401s must share one refresh.
  useEffect(() => {
    let inflight: Promise<string | null> | null = null;
    setAccessTokenRefresher(() => {
      inflight ??= clientApi<{ accessToken: string }>('/auth/refresh', { method: 'POST' })
        .then(({ accessToken }) => {
          const raw = window.localStorage.getItem(TOKEN_KEY);
          const current = raw ? (JSON.parse(raw) as Session) : null;
          if (!current) return null;
          const next = { ...current, accessToken };
          window.localStorage.setItem(TOKEN_KEY, JSON.stringify(next));
          setSession(next);
          return accessToken;
        })
        .catch(() => {
          // The failed call already reports "Session expired"; just return to the sign-in form.
          window.localStorage.removeItem(TOKEN_KEY);
          setSession(null);
          return null;
        })
        .finally(() => {
          setTimeout(() => (inflight = null), 0);
        });
      return inflight;
    });
    return () => setAccessTokenRefresher(null);
  }, []);

  return { session, ready, signIn, signOut, token: session?.accessToken ?? null };
}

export function SignIn({ onSignIn }: { onSignIn: (email: string, password: string) => Promise<unknown> }) {
  const { t } = useLocale();
  // Never prefill credentials: this form ships to production.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSignIn(email, password);
      toast.success('Signed in');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid min-h-[70dvh] max-w-md place-items-center px-4 pt-[104px]">
      <Card className="w-full">
        <CardBody className="p-6">
          <span className="grid h-11 w-11 place-items-center rounded-[var(--radius-leaf)] border border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--accent)]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-2xl">{t('dashboard.signin')}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-dim)]">
            Owner access to content, messages, match reports and traffic. Credentials come from your{' '}
            <code className="font-mono text-[var(--accent)]">.env</code>.
          </p>

          {API_ENABLED ? (
            <form onSubmit={submit} className="mt-5 space-y-4">
              <Field label={t('dashboard.email')}>
                {(props) => (
                  <Input
                    {...props}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                  />
                )}
              </Field>
              <Field label={t('dashboard.password')} error={error ?? undefined}>
                {(props) => (
                  <Input
                    {...props}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                )}
              </Field>
              <Button type="submit" size="lg" className="w-full" disabled={busy}>
                <Activity className="h-4 w-4" />
                {busy ? 'Signing in…' : t('dashboard.signin')}
              </Button>
            </form>
          ) : (
            <p className="mt-5 text-[13.5px] leading-relaxed text-[var(--text-muted)]" role="status">
              {t('dashboard.noApi')}
            </p>
          )}

          {process.env.NODE_ENV === 'development' ? (
            <p className="mt-4 rounded-[8px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2.5 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
              Local development: sign in with <code className="font-mono">ADMIN_EMAIL</code> and{' '}
              <code className="font-mono">ADMIN_PASSWORD</code> from <code className="font-mono">.env</code>.
            </p>
          ) : null}
        </CardBody>
      </Card>
    </div>
  );
}

export function DashboardHeader({
  session,
  onSignOut,
  children,
}: {
  session: Session;
  onSignOut: () => void;
  children?: React.ReactNode;
}) {
  const { t } = useLocale();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
      <div>
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 text-[var(--accent)]" />
          <span className="mono-label !text-[var(--accent)]">Owner console</span>
        </div>
        <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.6rem)]">{t('dashboard.title')}</h1>
      </div>
      <div className="flex items-center gap-3">
        {children}
        <div className="hidden text-right sm:block">
          <div className="text-[13px] font-medium text-[var(--text)]">{session.user.name}</div>
          <div className="font-mono text-[12.5px] text-[var(--text-faint)]">
            {session.user.email} · {session.user.role}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onSignOut}>
          <LogOut className="h-3.5 w-3.5" />
          {t('dashboard.signout')}
        </Button>
      </div>
    </div>
  );
}

export function useDebounced<T>(value: T, delay = 220): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useSavedViews(key: string) {
  const storageKey = `signal-views-${key}`;
  const [views, setViews] = useState<{ name: string; query: string; sort: string }[]>([]);

  useEffect(() => {
    try {
      setViews(JSON.parse(window.localStorage.getItem(storageKey) ?? '[]'));
    } catch {
      setViews([]);
    }
  }, [storageKey]);

  const save = useCallback(
    (view: { name: string; query: string; sort: string }) => {
      setViews((prev) => {
        const next = [...prev.filter((v) => v.name !== view.name), view].slice(-6);
        window.localStorage.setItem(storageKey, JSON.stringify(next));
        return next;
      });
    },
    [storageKey],
  );

  const remove = useCallback(
    (name: string) => {
      setViews((prev) => {
        const next = prev.filter((v) => v.name !== name);
        window.localStorage.setItem(storageKey, JSON.stringify(next));
        return next;
      });
    },
    [storageKey],
  );

  return useMemo(() => ({ views, save, remove }), [views, save, remove]);
}
