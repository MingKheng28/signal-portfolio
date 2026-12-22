import Image from 'next/image';
import { WORDMARK_LEAVES, WORDMARK_LETTERS, WORDMARK_VIEWBOX } from '@/lib/wordmark';
import { PLANTS, type PlantName } from '@/lib/plants';
import { cn } from '@/lib/utils';

/** The logo. Letters take the text colour, the two leaves the accent. Set its size with a height class. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={cn('h-5 w-auto', className)} aria-hidden="true">
      <path fill="currentColor" d={WORDMARK_LETTERS} />
      <path className="fill-[var(--wordmark-leaf,var(--accent))]" d={WORDMARK_LEAVES} />
    </svg>
  );
}

/** One of the cut-out plants. Decorative, so it stays out of the accessibility tree. */
export function PlantPhoto({
  name,
  className,
  priority = false,
  sizes = '(min-width: 768px) 420px, 60vw',
}: {
  name: PlantName;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const { width, height } = PLANTS[name];
  return (
    <Image
      src={`/garden/plants/${name}.webp`}
      alt=""
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      className={cn('object-contain', className)}
    />
  );
}
