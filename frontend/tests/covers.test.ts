import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { seedContent } from '../src/content';
import { withCovers } from '../src/lib/covers';

describe('project covers', () => {
  it('point at files that ship with the site', () => {
    const covers = seedContent.projects.map((p) => p.coverImage).filter(Boolean);
    expect(covers.length).toBeGreaterThan(0);
    for (const cover of covers)
      expect(existsSync(path.join(__dirname, '../public', cover)), cover).toBe(true);
  });

  it('fill in for a stored project without one, and never replace its own', () => {
    const bundled = seedContent.projects.find((p) => p.coverImage)!;
    const cover = (coverImage: string | null) =>
      withCovers([{ ...bundled, coverImage: coverImage as string }], seedContent.projects)[0]!.coverImage;
    expect(cover(null)).toBe(bundled.coverImage);
    expect(cover('/own.webp')).toBe('/own.webp');
  });
});
