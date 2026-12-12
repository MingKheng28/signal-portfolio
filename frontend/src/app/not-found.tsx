import Link from 'next/link';
import { Compass, Home, Radar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="relative grid min-h-[80dvh] place-items-center overflow-hidden px-4 pt-[68px]">
      <div className="aurora" />
      <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] opacity-60" />
      <div className="relative text-center">
        <span className="mono-label !text-[var(--color-alert-400)]">404 · route not found</span>
        <h1 className="text-gradient mt-4 font-display text-[clamp(4rem,16vw,9rem)] leading-none font-bold tracking-[-0.06em]">
          404
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[var(--text-dim)]">
          This endpoint does not exist. The signal you were looking for is somewhere else — try the map below.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Button asChild size="lg">
            <Link href="/">
              <Home className="h-4 w-4" />
              Back home
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/work">
              <Compass className="h-4 w-4" />
              Browse work
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/career-lab">
              <Radar className="h-4 w-4" />
              Career Lab
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
