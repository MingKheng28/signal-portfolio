import type { CSSProperties } from 'react';
import Image from 'next/image';
import { BEHIND, WALLS, type LedgeName, type Slot, type WallName } from '@/lib/garden/layout';
import { PLANTS } from '@/lib/plants';
import { cn } from '@/lib/utils';

/** A plant in a scene: the box stays put, the breeze and the visitor's hand move what is inside. */
export function Plant({
  slot,
  index = 0,
  from = 'bottom',
  priority = false,
}: {
  slot: Slot;
  index?: number;
  from?: 'bottom' | 'top';
  priority?: boolean;
}) {
  const { width, height } = PLANTS[slot.plant];
  const above = slot.plant.endsWith('4');
  return (
    <span
      data-plant
      data-flip={slot.flip}
      data-turn={slot.turn}
      data-above={above}
      className={cn('plant', above && 'plant-above', slot.wide && 'max-md:hidden')}
      style={
        {
          [slot.side]: `calc(${slot.x} * var(--u))`,
          [from]: `calc(${slot.y} * var(--u))`,
          width: `calc(${slot.w} * var(--u))`,
          transform: `rotate(${slot.turn}deg)${slot.flip ? ' scaleX(-1)' : ''}`,
          '--breeze': `${5.5 + ((index * 7) % 5) * 0.7}s`,
          '--offset': `${-((index * 13) % 9)}s`,
        } as CSSProperties
      }
    >
      <span className="plant-breeze">
        <Image
          src={`/garden/plants/${slot.plant}.webp`}
          alt=""
          width={width}
          height={height}
          sizes={`(min-width: 768px) ${Math.round(slot.w * 1.1)}vw, ${Math.round(slot.w * 2.2)}vw`}
          priority={priority}
        />
      </span>
    </span>
  );
}

/**
 * A planted shelf where one layer of the jar ends and the next begins. It sits
 * across the top edge of its section: plants above the line, soil below.
 */
export function Ledge({ name }: { name: Exclude<LedgeName, 'canopy'> }) {
  return (
    <div data-scene className={cn('ledge no-print', name === 'floor' && 'ledge-floor')} aria-hidden="true">
      {BEHIND[name].map((slot, i) => (
        <Plant key={i} slot={slot} index={i + name.length} />
      ))}
      <Image
        src={`/garden/ledges/${name}.webp`}
        alt=""
        width={2400}
        height={800}
        sizes="(min-width: 1000px) 100vw, 1000px"
        className="ledge-shelf"
      />
    </div>
  );
}

/** Plants leaning in beside the reading column. Only where there is room for them. */
export function Wall({ name }: { name: WallName }) {
  return (
    <div data-scene className="garden-wall no-print" aria-hidden="true">
      {WALLS[name].map((slot, i) => {
        const { width, height } = PLANTS[slot.plant];
        return (
          <span
            key={i}
            data-plant
            data-flip={slot.flip}
            data-turn={slot.turn}
            className="plant"
            style={
              {
                [slot.side]: `calc(var(--gutter) * ${(-slot.w * 0.66).toFixed(2)})`,
                top: `${slot.y}%`,
                width: `calc(var(--gutter) * ${slot.w})`,
                transform: `translateY(-90%) rotate(${slot.turn}deg)${slot.flip ? ' scaleX(-1)' : ''}`,
                '--breeze': `${6 + i}s`,
                '--offset': `${-i * 2.3}s`,
              } as CSSProperties
            }
          >
            <span className="plant-breeze">
              <Image
                src={`/garden/plants/${slot.plant}.webp`}
                alt=""
                width={width}
                height={height}
                sizes="(min-width: 1280px) 26vw, 1px"
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}
