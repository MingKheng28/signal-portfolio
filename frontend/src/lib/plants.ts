/**
 * Cut-out photographs in public/garden/plants, with their pixel size.
 * Numbers 1 to 3 stand upright; number 4 is the same species seen from above.
 */
export const PLANTS = {
  'calathea-1': { width: 960, height: 856 },
  'fern-1': { width: 960, height: 513 },
  'anthurium-1': { width: 960, height: 609 },
  'sorrel-1': { width: 960, height: 818 },
  'calathea-2': { width: 960, height: 901 },
  'fern-2': { width: 960, height: 452 },
  'anthurium-2': { width: 960, height: 582 },
  'sorrel-2': { width: 783, height: 960 },
  'calathea-3': { width: 960, height: 696 },
  'fern-3': { width: 960, height: 440 },
  'anthurium-3': { width: 960, height: 619 },
  'sorrel-3': { width: 669, height: 960 },
  'calathea-4': { width: 956, height: 960 },
  'fern-4': { width: 927, height: 960 },
  'anthurium-4': { width: 960, height: 925 },
} as const;
export type PlantName = keyof typeof PLANTS;

const UPRIGHT = (Object.keys(PLANTS) as PlantName[]).filter((name) => !name.endsWith('4'));

/** The plant for a project, by its position in the list. Neighbours never share a species. */
export function plantFor(order: number): PlantName {
  const index = Number.isFinite(order) ? Math.trunc(order) : 0;
  return UPRIGHT[((index % UPRIGHT.length) + UPRIGHT.length) % UPRIGHT.length]!;
}
