import { describe, expect, it } from 'vitest';
import {
  clamp,
  compactNumber,
  duration,
  formatDate,
  hashString,
  readingTime,
  seededRandom,
  slugify,
} from '../src/lib/utils';
import { seedContent } from '../src/content';
import { toJsonResume, toPlainText } from '../src/lib/resume-export';

describe('utils', () => {
  it('slugifies Vietnamese diacritics', () => {
    expect(slugify('Thi Bằng Lái Xe')).toBe('thi-bang-lai-xe');
    expect(slugify('Đà Nẵng — Remote')).toBe('da-nang-remote');
  });

  it('formats dates and ranges unambiguously', () => {
    expect(formatDate('2026-05-15')).toBe('May 2026');
    expect(formatDate(null)).toBe('Present');
  });

  it('computes durations', () => {
    expect(duration('2024-05-01', '2026-05-01')).toBe('2 yr');
    expect(duration('2026-01-01', '2026-04-01')).toBe('3 mo');
  });

  it('clamps and compacts', () => {
    expect(clamp(140, 0, 100)).toBe(100);
    expect(compactNumber(12345)).toBe('12.3K');
  });

  it('estimates reading time', () => {
    expect(readingTime('word '.repeat(440))).toBe(2);
  });

  it('produces deterministic seeded randomness', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(hashString('realtime-crm')).toBe(hashString('realtime-crm'));
    expect(hashString('realtime-crm')).not.toBe(hashString('sso-vietprodev'));
  });
});

describe('seed content integrity', () => {
  it('has all 14 required sections worth of data', () => {
    expect(seedContent.profile.fullName).toBeTruthy();
    expect(seedContent.experience.length).toBeGreaterThan(0);
    expect(seedContent.skills.length).toBeGreaterThan(10);
    expect(seedContent.projects.length).toBeGreaterThanOrEqual(10);
    expect(seedContent.posts.length).toBeGreaterThanOrEqual(4);
    expect(seedContent.certifications.length).toBeGreaterThan(0);
    expect(seedContent.roadmap.length).toBeGreaterThan(0);
    expect(seedContent.goals.length).toBeGreaterThan(0);
    expect(seedContent.contributions.length).toBeGreaterThan(0);
    expect(seedContent.github.repos.length).toBe(12);
    expect(seedContent.resume.atsChecks.length).toBe(8);
  });

  it('uses unique project and post slugs', () => {
    const projectSlugs = seedContent.projects.map((p) => p.slug);
    const postSlugs = seedContent.posts.map((p) => p.slug);
    expect(new Set(projectSlugs).size).toBe(projectSlugs.length);
    expect(new Set(postSlugs).size).toBe(postSlugs.length);
  });

  it('keeps skill proficiency in range and slugs unique', () => {
    for (const skill of seedContent.skills) {
      expect(skill.proficiency).toBeGreaterThanOrEqual(0);
      expect(skill.proficiency).toBeLessThanOrEqual(100);
    }
    const slugs = seedContent.skills.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('provides Vietnamese variants for bilingual profile fields', () => {
    expect(seedContent.profile.summaryVi.length).toBeGreaterThan(50);
    expect(seedContent.profile.longBioVi.length).toBeGreaterThan(50);
    expect(seedContent.experience[0]!.highlightsVi.length).toBe(seedContent.experience[0]!.highlights.length);
  });

  it('does not invent GitHub metrics', () => {
    expect(seedContent.github.totalStars).toBe(0);
    for (const repo of seedContent.github.repos) expect(repo.stars).toBe(0);
  });
});

describe('resume exports', () => {
  it('emits JSON Resume with every section populated', () => {
    const json = toJsonResume(seedContent);
    expect(json.basics.name).toBe(seedContent.profile.fullName);
    expect(json.work.length).toBe(seedContent.experience.length);
    expect(json.skills.length).toBe(seedContent.skills.length);
    expect(json.projects.length).toBe(seedContent.projects.length);
    expect(json.certificates.length).toBe(seedContent.certifications.length);
  });

  it('produces ATS-safe plain text', () => {
    const text = toPlainText(seedContent);
    for (const heading of [
      'SUMMARY',
      'SKILLS',
      'EXPERIENCE',
      'PROJECTS',
      'EDUCATION',
      'CERTIFICATIONS',
      'LANGUAGES',
    ]) {
      expect(text).toContain(heading);
    }
    expect(text).toContain(seedContent.profile.email);
    expect(text).not.toMatch(/\|---/);
    const words = text.split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThan(350);
    expect(words).toBeLessThan(1600);
  });
});
