import Link from 'next/link';
import { PlantPhoto } from '@/components/ui/botanical';
import { Button } from '@/components/ui/button';
import { T } from '@/lib/i18n';

export default function NotFound() {
  return (
    <div className="grid min-h-[80dvh] place-items-center px-4 pt-[100px] pb-16">
      <div className="text-center">
        <PlantPhoto name="fern-2" priority className="mx-auto h-[190px] w-full max-w-[340px]" />
        <h1 className="mt-6 font-display text-[clamp(2rem,6vw,3.25rem)] leading-[1.15]">
          <T k="notFound.title" />
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15.5px] leading-relaxed text-[var(--text-dim)]">
          <T k="notFound.body" />
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Button asChild size="lg">
            <Link href="/">
              <T k="notFound.home" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/work">
              <T k="cta.work" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
