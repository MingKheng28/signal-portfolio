import { NextResponse, type NextRequest } from 'next/server';

type Handler = (req: NextRequest, evt: unknown) => Promise<Response>;
let clerk: Handler | null = null;

/**
 * Clerk runs only when a publishable key exists at build time. CLERK_ENABLED is
 * inlined by next.config, so without a key the Clerk import sits in a dead branch
 * and is left out of the bundle: the default deployment uses the built-in JWT session.
 */
export default async function middleware(request: NextRequest, event: unknown) {
  if (process.env.CLERK_ENABLED) {
    if (!clerk) {
      const { clerkMiddleware } = await import('@clerk/nextjs/server');
      clerk = clerkMiddleware() as unknown as Handler;
    }
    return clerk(request, event);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)',
    '/(api|trpc)(.*)',
  ],
};
