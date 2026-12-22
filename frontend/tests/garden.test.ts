import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEHIND, curtain, HERO, LEDGES, OVERHANG, WALLS, type Slot } from '@/lib/garden/layout';
import { advance, spring } from '@/lib/garden/spring';
import { torque } from '@/lib/garden/sway';
import { PLANTS, plantFor } from '@/lib/plants';

const publicDir = path.join(__dirname, '../public/garden');
const FRAME = 1 / 60;

describe('stem spring', () => {
  it('bends when pushed, swings back past rest, then settles', () => {
    const stem = spring();
    for (let i = 0; i < 12; i++) advance(stem, 60, 0, FRAME, 2);
    expect(stem.x).toBeGreaterThan(0.2);

    let furthestBack = 0;
    for (let i = 0; i < 60 * 4; i++) {
      advance(stem, 0, 0, FRAME, 2);
      furthestBack = Math.min(furthestBack, stem.x);
    }
    expect(furthestBack).toBeLessThan(-0.05);
    expect(Math.abs(stem.x)).toBeLessThan(0.01);
  });

  it('never bends past its limit, even on a slow frame', () => {
    const stem = spring();
    for (let i = 0; i < 40; i++) {
      advance(stem, 5000, -5000, 0.5, 1);
      expect(Math.hypot(stem.x, stem.y)).toBeLessThanOrEqual(1.0001);
    }
  });
});

describe('planting plan', () => {
  it('has a file for every shelf and every plant', () => {
    for (const name of [...LEDGES, 'far'])
      expect(existsSync(path.join(publicDir, 'ledges', `${name}.webp`)), name).toBe(true);
    for (const name of Object.keys(PLANTS))
      expect(existsSync(path.join(publicDir, 'plants', `${name}.webp`))).toBe(true);
  });

  it('plants both walls of the opening scene and of every shelf, on phones too', () => {
    const scenes: Record<string, Slot[]> = { ...HERO, overhang: OVERHANG, ...BEHIND };
    for (const [name, slots] of Object.entries(scenes)) {
      const sides = new Set(slots.filter((slot) => !slot.wide).map((slot) => slot.side));
      expect(sides, name).toEqual(new Set(['left', 'right']));
    }
  });

  it('keeps every wall plant inside its section', () => {
    for (const slot of Object.values(WALLS).flat()) {
      expect(slot.y).toBeGreaterThan(0);
      expect(slot.y).toBeLessThan(100);
    }
  });

  it('covers the whole screen before the opening, the same way every time', () => {
    const leaves = curtain();
    expect(leaves).toEqual(curtain());
    for (let x = 0; x <= 100; x += 5) {
      for (let y = 0; y <= 100; y += 5) {
        const nearest = Math.min(...leaves.map((leaf) => Math.hypot(leaf.x - x, leaf.y - y)));
        expect(nearest, `${x}, ${y}`).toBeLessThan(17);
      }
    }
  });
});

describe('touch', () => {
  it('bends an upright plant the way it is pushed', () => {
    expect(torque(0, -1, 10, 0)).toBeGreaterThan(0);
    expect(torque(0, -1, -10, 0)).toBeLessThan(0);
  });

  it('does not turn a plant pushed straight along its stem', () => {
    expect(torque(0, -1, 0, 10)).toBeCloseTo(0);
  });
});

describe('plantFor', () => {
  it('is stable, and neighbours never share a species', () => {
    const species = (order: number) => plantFor(order).split('-')[0];
    expect(plantFor(3)).toBe(plantFor(3));
    for (let order = -3; order < 40; order++) expect(species(order)).not.toBe(species(order + 1));
  });

  it('copes with a missing order', () => {
    expect(PLANTS).toHaveProperty(plantFor(Number.NaN));
  });
});
