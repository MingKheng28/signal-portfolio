import { describe, expect, it } from 'vitest';
import {
  atsChecks,
  buildProfileCorpus,
  extractKeywords,
  inferSeniority,
  matchProfile,
  tokenize,
} from '../src/services/matcher.service.js';
import { languageStats, repoQuality, specializations } from '../src/services/analysis.service.js';
import { loadSeed } from '../src/data/seed.js';
import { toPlainText, toJsonResume } from '../src/services/resume.service.js';

const seed = loadSeed();

const corpus = () =>
  buildProfileCorpus({
    skills: seed.skills as never,
    projects: seed.projects as never,
    experience: seed.experience as never,
    posts: seed.posts as never,
    certifications: seed.certifications as never,
    summary: String((seed.profile as Record<string, unknown>).summary),
  });

const JD = `Backend Engineer (Node.js / TypeScript)
Requirements: 3+ years Node.js and TypeScript, PostgreSQL, REST API design, JWT authentication,
Docker, CI/CD, unit testing. Experience with WebSocket real-time systems is required.
Nice to have: Kubernetes, AWS, Kafka.`;

describe('tokenizer', () => {
  it('normalizes synonyms and drops stopwords', () => {
    const tokens = tokenize('We need NodeJS, Postgres and TS with CI/CD');
    expect(tokens).toContain('node.js');
    expect(tokens).toContain('postgresql');
    expect(tokens).toContain('typescript');
    expect(tokens).not.toContain('and');
  });
});

describe('keyword extraction', () => {
  it('weights required skills above nice-to-haves', () => {
    const keywords = extractKeywords(JD);
    const node = keywords.find((k) => k.term === 'node.js');
    const k8s = keywords.find((k) => k.term === 'kubernetes');
    expect(node).toBeDefined();
    expect(k8s).toBeDefined();
    expect(node!.weight).toBeGreaterThan(k8s!.weight);
    expect(k8s!.required).toBe(false);
  });

  it('infers seniority from the posting', () => {
    expect(inferSeniority('Senior Backend Engineer, 5+ years')).toBe('Senior');
    expect(inferSeniority('Internship — fresher welcome')).toBe('Intern / Fresher');
    expect(inferSeniority('Mid-level developer, 3+ years')).toBe('Mid-level');
  });
});

describe('match engine', () => {
  const result = matchProfile(JD, corpus(), toPlainText(seed));

  it('scores a well-aligned profile in the GOOD/STRONG band', () => {
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(['GOOD', 'STRONG']).toContain(result.verdict);
  });

  it('matches the core stack and reports real gaps', () => {
    const matched = result.matched.map((m) => m.term);
    expect(matched).toContain('node.js');
    expect(matched).toContain('postgresql');
    expect(matched).toContain('websocket');
    const gaps = result.gaps.map((g) => g.term);
    expect(gaps).toContain('kubernetes');
    expect(gaps).toContain('kafka');
  });

  it('attaches evidence to matched terms', () => {
    const node = result.matched.find((m) => m.term === 'node.js');
    expect(node!.evidence.length).toBeGreaterThan(0);
  });

  it('produces actionable roadmap items from gaps', () => {
    expect(result.roadmap.length).toBeGreaterThan(0);
    expect(result.roadmap[0]!.title).toMatch(/Close gap/);
  });

  it('scores an unrelated job lower than an aligned one', () => {
    const unrelated = matchProfile(
      'Senior iOS Swift Engineer. Requirements: Swift, SwiftUI, UIKit, Core Data, Xcode, App Store delivery, Objective-C, mobile CI.',
      corpus(),
      toPlainText(seed),
    );
    expect(unrelated.score).toBeLessThan(result.score);
  });

  it('is deterministic across runs', () => {
    const again = matchProfile(JD, corpus(), toPlainText(seed));
    expect(again.score).toBe(result.score);
    expect(again.coverage).toBe(result.coverage);
  });
});

describe('ATS checks', () => {
  it('passes on the plain-text export', () => {
    const checks = atsChecks(toPlainText(seed), extractKeywords(JD));
    expect(checks.find((c) => c.label.includes('Contact email'))!.pass).toBe(true);
    expect(checks.find((c) => c.label.includes('Standard section'))!.pass).toBe(true);
  });

  it('fails when contact details are missing', () => {
    const checks = atsChecks('Experience\nBuilt things.', []);
    expect(checks.find((c) => c.label.includes('Contact email'))!.pass).toBe(false);
  });
});

describe('resume exports', () => {
  it('emits valid JSON Resume basics', () => {
    const json = toJsonResume(seed);
    expect(json.basics.name).toBeTruthy();
    expect(json.work.length).toBe(seed.experience.length);
    expect(json.$schema).toContain('jsonresume');
  });

  it('plain text has standard headings and no layout tables', () => {
    const text = toPlainText(seed);
    expect(text).toContain('EXPERIENCE');
    expect(text).toContain('SKILLS');
    expect(text).not.toContain('|---');
  });
});

describe('github analysis', () => {
  const repos = (seed.github as Record<string, any>).repos.map((r: any) => ({
    id: 1,
    name: r.name,
    full_name: `MingKheng28/${r.name}`,
    description: r.description,
    html_url: r.url,
    homepage: null,
    language: r.language,
    topics: r.topics ?? [],
    stargazers_count: r.stars,
    forks_count: r.forks,
    watchers_count: 0,
    open_issues_count: 0,
    size: r.sizeKb,
    fork: false,
    archived: false,
    license: null,
    pushed_at: r.pushedAt,
    created_at: '2024-04-10',
  }));

  it('derives language shares that sum to ~100', () => {
    const stats = languageStats(repos as never);
    const total = stats.reduce((a, b) => a + b.share, 0);
    expect(total).toBeGreaterThan(95);
    expect(total).toBeLessThan(105);
  });

  it('infers backend and security specializations from real repos', () => {
    const specs = specializations(repos as never);
    const names = specs.map((s) => s.name);
    expect(names).toContain('Backend & APIs');
    expect(names).toContain('Identity & Security');
  });

  it('scores repository hygiene transparently', () => {
    const quality = repoQuality(repos[3] as never);
    expect(quality.signals.length).toBeGreaterThan(5);
    expect(quality.score).toBeGreaterThanOrEqual(0);
    expect(quality.score).toBeLessThanOrEqual(100);
  });
});
