import type { PlantName } from '@/lib/plants';

/** The planted shelves in public/garden/ledges, canopy floor to the bottom of the jar. All 3:1. */
export const LEDGES = ['canopy', 'wood', 'fern', 'moss', 'stone', 'floor'] as const;
export type LedgeName = (typeof LEDGES)[number];

export interface Slot {
  plant: PlantName;
  /** Wall of the jar the plant belongs to. */
  side: 'left' | 'right';
  /** Distance of the picture's near edge from that wall; negative sits outside. */
  x: number;
  /** Distance of the picture's lower edge from the bottom of its scene. */
  y: number;
  /** Picture width. Like `x` and `y`, in scene units (`--u`). */
  w: number;
  /** Lean, degrees clockwise. */
  turn: number;
  flip: boolean;
  /** Left out on phones. */
  wide: boolean;
}

type Row = [PlantName, number, number, number, number, 0 | 1, (0 | 1)?];

const wall = (side: Slot['side'], rows: Row[]): Slot[] =>
  rows.map(([plant, x, y, w, turn, flip, wide = 0]) => ({
    plant,
    side,
    x,
    y,
    w,
    turn,
    flip: flip === 1,
    wide: wide === 1,
  }));

/**
 * The opening scene, in two depths. Columns: plant, x, y, width, turn, flip,
 * wide screens only. Later rows are drawn in front.
 */
export const HERO: Record<'middle' | 'front', Slot[]> = {
  middle: [
    ...wall('left', [
      ['anthurium-4', -9, 37, 27, 62, 0, 1],
      ['calathea-3', -4, 27, 24, 16, 0, 1],
      ['anthurium-2', -7, 16, 33, 18, 0],
      ['calathea-2', 13, 13, 19, 6, 1, 1],
    ]),
    ...wall('right', [
      ['fern-4', -11, 36, 29, -70, 1, 1],
      ['anthurium-3', -8, 25, 31, -22, 1, 1],
      ['calathea-1', -2, 16, 25, -8, 0],
      ['anthurium-1', 12, 11, 24, -4, 1, 1],
    ]),
  ],
  front: [
    ...wall('left', [
      ['fern-1', -15, 25, 34, 34, 0, 1],
      ['anthurium-2', 1, 23, 24, 26, 0, 1],
      ['calathea-1', -9, 8, 29, 8, 0],
      ['fern-2', 9, 9, 25, 4, 0],
    ]),
    ...wall('right', [
      ['fern-2', -15, 24, 34, -32, 1, 1],
      ['anthurium-1', 1, 23, 25, -28, 1, 1],
      ['calathea-2', -6, 8, 28, -10, 0],
      ['fern-3', 10, 9, 24, -6, 1],
    ]),
  ],
};

/** Foliage hanging from the mouth of the jar. `y` is measured from the top here. */
export const OVERHANG: Slot[] = [
  ...wall('left', [
    ['calathea-4', -8, -11, 25, 150, 0],
    ['fern-4', 4, -15, 24, 168, 0, 1],
    ['anthurium-4', 20, -14, 18, 200, 1, 1],
  ]),
  ...wall('right', [
    ['anthurium-4', -8, -11, 27, 196, 0],
    ['fern-4', 6, -15, 25, 190, 1, 1],
    ['calathea-4', 22, -12, 16, 170, 1, 1],
  ]),
];

/** Living plants rooted behind each shelf; the moss in front hides where they start. */
export const BEHIND: Record<Exclude<LedgeName, 'canopy'>, Slot[]> = {
  wood: [
    ...wall('left', [
      ['anthurium-2', -5, 14, 22, 10, 0],
      ['calathea-3', 12, 13, 13, 4, 0, 1],
    ]),
    ...wall('right', [
      ['calathea-1', -2, 14, 18, -8, 0],
      ['anthurium-3', 13, 13, 14, -6, 1, 1],
    ]),
  ],
  fern: [
    ...wall('left', [
      ['fern-1', -5, 13, 26, 14, 0],
      ['anthurium-1', 12, 12, 18, 4, 0, 1],
    ]),
    ...wall('right', [
      ['fern-2', -5, 14, 27, -12, 1],
      ['calathea-2', 14, 12, 14, -4, 0, 1],
    ]),
  ],
  moss: [
    ...wall('left', [['sorrel-2', 12, 13, 8, -4, 0]]),
    ...wall('right', [
      ['sorrel-1', 26, 11, 9, 4, 1, 1],
      ['fern-3', 3, 15, 14, -8, 1],
    ]),
  ],
  stone: [...wall('left', [['fern-3', 13, 12, 16, 8, 0]]), ...wall('right', [['fern-1', 1, 13, 20, -10, 1]])],
  floor: [
    ...wall('left', [
      ['calathea-1', -5, 13, 22, 12, 0],
      ['anthurium-3', 8, 12, 20, 6, 0, 1],
      ['sorrel-2', 31, 10, 8, 0, 0],
    ]),
    ...wall('right', [
      ['calathea-3', -4, 13, 23, -12, 1],
      ['anthurium-2', 10, 12, 19, -6, 1, 1],
      ['sorrel-1', 30, 10, 9, 0, 1],
    ]),
  ],
};

export type WallName = 'about' | 'experience' | 'work' | 'blog' | 'contact';
/**
 * Plants leaning in from the walls beside the reading column, on wide screens.
 * `y` is how far down the section the root sits, 0 to 100, and `w` is a share
 * of the free space beside the column.
 */
export const WALLS: Record<WallName, Slot[]> = {
  about: [
    ...wall('left', [['fern-1', 0, 46, 1.85, 62, 0]]),
    ...wall('right', [
      ['calathea-1', 0, 30, 1.6, -48, 0],
      ['fern-2', 0, 76, 1.85, -58, 1],
    ]),
  ],
  experience: [
    ...wall('left', [['calathea-3', 0, 52, 1.55, 54, 0]]),
    ...wall('right', [
      ['fern-1', 0, 40, 1.85, -60, 1],
      ['anthurium-2', 0, 78, 1.75, -56, 1],
    ]),
  ],
  work: [
    ...wall('left', [
      ['fern-2', 0, 32, 1.85, 60, 0],
      ['anthurium-1', 0, 62, 1.75, 54, 0],
    ]),
    ...wall('right', [
      ['anthurium-3', 0, 44, 1.75, -56, 1],
      ['fern-1', 0, 72, 1.85, -62, 1],
    ]),
  ],
  blog: wall('right', [['fern-3', 0, 60, 1.75, -56, 1]]),
  contact: [
    ...wall('left', [['fern-3', 0, 50, 1.75, 60, 0]]),
    ...wall('right', [['calathea-3', 0, 40, 1.5, -52, 1]]),
  ],
};

export interface Leaf {
  plant: PlantName;
  /** Centre of the leaf, percent of the viewport. */
  x: number;
  y: number;
  turn: number;
  flip: boolean;
  /** Share of the longer side of the screen, percent. */
  size: number;
}

/** A small repeatable random source, so the same garden grows every time. */
export function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** The leaves that cover the whole screen before the opening, back to front. */
export function curtain(columns = 7, rows = 5): Leaf[] {
  const random = seeded(11);
  const kinds: PlantName[] = [
    'calathea-4',
    'anthurium-1',
    'fern-4',
    'calathea-1',
    'anthurium-4',
    'calathea-2',
  ];
  const leaves: Leaf[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = ((column + 0.5 + (row % 2 ? 0.28 : -0.22)) / columns) * 100 + (random() - 0.5) * 6;
      leaves.push({
        plant: kinds[(column * 2 + row * 3) % kinds.length]!,
        x,
        y: ((row + 0.4) / rows) * 104 + (random() - 0.5) * 8,
        turn: (random() - 0.5) * 80 + (x < 50 ? 26 : -26),
        flip: random() > 0.5,
        size: 34 + random() * 10,
      });
    }
  }
  return leaves;
}
