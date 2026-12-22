import { describe, expect, it } from 'vitest';
import { withTranslations } from '../src/lib/translations';

interface Role {
  company: string;
  role: string;
  roleVi?: string;
  highlights: string[];
  highlightsVi?: string[];
}
const source: Role[] = [
  { company: 'A', role: 'Engineer', roleVi: 'Kỹ sư', highlights: ['One'], highlightsVi: ['Một'] },
];
const fill = (item: Role) => withTranslations([item], source, 'company', ['role', 'highlights'])[0]!;

describe('withTranslations', () => {
  it('adds the bundled Vietnamese while the English is unchanged', () => {
    expect(fill({ company: 'A', role: 'Engineer', highlights: ['One'] })).toMatchObject({
      roleVi: 'Kỹ sư',
      highlightsVi: ['Một'],
    });
  });

  it('drops a translation once its English was edited', () => {
    const item = fill({ company: 'A', role: 'Lead Engineer', highlights: ['One'] });
    expect(item.roleVi).toBeUndefined();
    expect(item.highlightsVi).toEqual(['Một']);
  });

  it('leaves unknown items and existing translations alone', () => {
    expect(fill({ company: 'B', role: 'Engineer', highlights: [] }).roleVi).toBeUndefined();
    expect(fill({ company: 'A', role: 'Engineer', roleVi: 'Khác', highlights: [] }).roleVi).toBe('Khác');
  });
});
