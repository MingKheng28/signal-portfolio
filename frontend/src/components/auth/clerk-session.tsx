'use client';

import { useEffect } from 'react';
import { ClerkProvider, SignIn, useAuth, useUser } from '@clerk/nextjs';
import { Card, CardBody } from '@/components/ui/card';

export const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function ClerkRoot({ children }: { children: React.ReactNode }) {
  if (!clerkEnabled) return <>{children}</>;
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#2e5d3e',
          colorBackground: '#fffdf7',
          colorText: '#1f2d23',
          colorInputBackground: '#efe8d8',
          colorInputText: '#1f2d23',
          borderRadius: '8px',
          fontFamily: 'var(--font-sans)',
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}

export interface ClerkSession {
  accessToken: string;
  user: { id: string; email: string; name: string; role: string };
}

/** Bridges a Clerk session into the dashboard's token-based API client. */
export function ClerkSessionBridge({ onSession }: { onSession: (session: ClerkSession | null) => void }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      onSession(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      const token = await getToken();
      if (cancelled || !token) return;
      onSession({
        accessToken: token,
        user: {
          id: user?.id ?? 'clerk-user',
          email: user?.primaryEmailAddress?.emailAddress ?? '',
          name: user?.fullName ?? user?.username ?? 'Clerk user',
          role: 'OWNER',
        },
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken, user, onSession]);

  return null;
}

export function ClerkSignIn() {
  return (
    <div className="mx-auto grid min-h-[70dvh] max-w-md place-items-center px-4 pt-[104px]">
      <Card className="w-full">
        <CardBody className="p-6">
          <h1 className="font-display text-2xl font-bold tracking-tight">Owner sign in</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-dim)]">
            Clerk is configured for this deployment. Sign in to manage content, messages and career reports.
          </p>
          <div className="mt-5 flex justify-center">
            <SignIn routing="hash" />
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
