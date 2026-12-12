import { NextResponse, type NextRequest } from 'next/server';

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

/**
 * Clerk middleware is only instantiated when a publishable key exists, so the
 * default deployment runs on the built-in JWT session with zero Clerk config.
 */
let handler: ((req: NextRequest, evt: unknown) => Promise<Response>) | null = null;

async function getHandler() {
  if (!handler) {
    const { clerkMiddleware } = await import('@clerk/nextjs/server');
    handler = clerkMiddleware() as unknown as typeof handler;
  }
  return handler!;
}

export default async function middleware(request: NextRequest, event: unknown) {
  if (!clerkEnabled) return NextResponse.next();
  const fn = await getHandler();
  return fn(request, event);
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)',
    '/(api|trpc)(.*)',
  ],
};
