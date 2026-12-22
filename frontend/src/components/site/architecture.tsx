import type { Project } from '@/content';

/** Layers listed from the visitor's side inwards; some projects store them the other way round. */
const OUTSIDE_IN = /^(web|api|gateway)\b/i;

/** The layers of a system, surface first and data at the bottom, darkening on the way down. */
export function ArchitectureLayers({ layers }: { layers: Project['architecture'] }) {
  const first = layers[0];
  if (!first) return null;
  const ordered = OUTSIDE_IN.test(first.layer) ? layers : [...layers].reverse();

  return (
    <ol className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--line)]">
      {ordered.map((layer, i) => (
        <li
          key={layer.layer}
          className="relative border-b border-[var(--line)] bg-[var(--surface)] py-4 pr-5 pl-8 last:border-b-0"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-3"
            style={{
              background: `color-mix(in srgb, var(--depth-bottom) ${Math.round((i / Math.max(1, ordered.length - 1)) * 100)}%, var(--depth-top))`,
            }}
          />
          <h3 className="font-display text-[17px]">{layer.layer}</h3>
          <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-dim)]">{layer.detail}</p>
        </li>
      ))}
    </ol>
  );
}
