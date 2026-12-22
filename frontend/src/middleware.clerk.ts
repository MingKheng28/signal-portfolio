import { clerkMiddleware } from '@clerk/nextjs/server';

/**
 * Next only picks this file up when next.config adds the `clerk.ts` extension, i.e. when a Clerk
 * key exists at build time. The default deployment uses the built-in JWT session and has no middleware.
 */
export default clerkMiddleware();

export const config = {
  // Vercel Services reject the Edge runtime.
  runtime: 'nodejs',
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)',
    '/(api|trpc)(.*)',
  ],
};
