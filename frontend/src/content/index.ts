import seed from '../../../database/seed/content.json';

export type Locale = 'en' | 'vi';

export interface Profile {
  fullName: string;
  /** The part of the full name people are called by; set large in the hero. */
  givenName?: string;
  nickname?: string;
  handle: string;
  headline: string;
  headlineVi: string;
  tagline: string;
  taglineVi: string;
  summary: string;
  summaryVi: string;
  longBio: string;
  longBioVi: string;
  role: string;
  yearsOfExp: number;
  location: string;
  timezone: string;
  email: string;
  phone: string;
  avatarUrl: string;
  availability: string;
  availabilityVi: string;
  resumeUrl: string;
  cvUrl: string;
  githubHandle: string;
  siteUrl: string;
  languages: { name: string; nameVi: string; level: string; levelVi: string }[];
  interests: string[];
  interestsVi?: string[];
  values: { title: string; titleVi: string; body: string; bodyVi: string }[];
  funFacts: string[];
  nowItems: { label: string; labelVi: string; value: string; valueVi?: string }[];
  seoTitle: string;
  seoDescription: string;
}

export interface Social {
  platform: string;
  label: string;
  url: string;
  icon: string;
  order: number;
}
export interface Stat {
  label: string;
  labelVi: string;
  value: number;
  suffix: string;
  hint: string;
}

export interface Experience {
  id: string;
  company: string;
  companyUrl: string;
  role: string;
  roleVi: string;
  employment: string;
  location: string;
  remote: boolean;
  startDate: string;
  endDate: string | null;
  current: boolean;
  summary: string;
  summaryVi: string;
  highlights: string[];
  highlightsVi: string[];
  metrics: { label: string; value: string }[];
  stack: string[];
  order: number;
}

export interface Education {
  id: string;
  institution: string;
  institutionVi?: string;
  degree: string;
  degreeVi?: string;
  field: string;
  fieldVi?: string;
  location: string;
  startDate: string;
  endDate: string | null;
  grade: string | null;
  gradeVi?: string;
  highlights: string[];
}

export interface Skill {
  name: string;
  slug: string;
  category: string;
  level: 'LEARNING' | 'WORKING' | 'ADVANCED' | 'EXPERT';
  proficiency: number;
  years: number;
  color: string;
  blurb: string;
  featured: boolean;
  order: number;
  evidence: string[];
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  taglineVi: string;
  description: string;
  problem: string;
  solution: string;
  impact: string;
  role: string;
  status: 'SHIPPED' | 'IN_PROGRESS' | 'ARCHIVED' | 'CONCEPT';
  featured: boolean;
  repoUrl: string;
  liveUrl: string;
  caseStudyUrl: string;
  coverImage: string;
  stack: string[];
  tags: string[];
  metrics: { label: string; value: string }[];
  highlights: string[];
  architecture: { layer: string; detail: string }[];
  startDate: string | null;
  endDate: string | null;
  stars: number;
  forks: number;
  language: string;
  order: number;
}

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  readingMinutes: number;
  publishedAt: string;
  views?: number;
}

export interface Certification {
  id: string;
  name: string;
  nameVi?: string;
  issuer: string;
  issuerVi?: string;
  issuerUrl: string;
  credentialId: string;
  credentialUrl: string;
  issuedAt: string;
  expiresAt: string | null;
  skills: string[];
  order: number;
}

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  quarter: string;
  status: 'PLANNED' | 'IN_PROGRESS' | 'DONE' | 'PAUSED';
  progress: number;
  category: string;
  skills: string[];
  resources: { label: string; url: string }[];
  outcomes: string[];
  startDate: string | null;
  targetDate: string | null;
  order: number;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  horizon: 'SHORT_TERM' | 'MID_TERM' | 'LONG_TERM';
  status: string;
  progress: number;
  targetDate: string | null;
  why: string;
  milestones: { label: string; done: boolean }[];
  metrics: { label: string; value: string }[];
  order: number;
}

export interface Contribution {
  id: string;
  repo: string;
  repoUrl: string;
  title: string;
  description: string;
  kind: string;
  url: string;
  state: string;
  additions: number;
  deletions: number;
  language: string;
  mergedAt: string;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  quote: string;
  relation: string;
  featured: boolean;
  order: number;
}

export interface GithubRepo {
  name: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  sizeKb: number;
  pushedAt: string;
  url: string;
  topics: string[];
}

export interface GithubData {
  username: string;
  profileUrl: string;
  avatarUrl: string;
  name: string;
  bio: string;
  location: string;
  accountCreatedAt: string;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  languages: { name: string; repos: number; share: number; color: string }[];
  specializations: { name: string; score: number; evidence: string[] }[];
  repos: GithubRepo[];
}

export interface Content {
  meta: { version: string; generatedAt: string; source: string; isSeed: boolean };
  profile: Profile;
  socials: Social[];
  stats: Stat[];
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  posts: Post[];
  certifications: Certification[];
  roadmap: RoadmapItem[];
  goals: Goal[];
  contributions: Contribution[];
  testimonials: Testimonial[];
  github: GithubData;
  resume: {
    targetRole: string;
    summary: string;
    keywords: string[];
    atsChecks: { label: string; pass: boolean }[];
  };
}

export const seedContent = seed as unknown as Content;

/** Picks the localized variant of a bilingual field when present. */
export function localized<T extends Record<string, unknown>>(row: T, field: string, locale: Locale): string {
  if (locale === 'vi') {
    const vi = row[`${field}Vi`];
    if (typeof vi === 'string' && vi.length > 0) return vi;
    const viArray = row[`${field}Vi`];
    if (Array.isArray(viArray)) return viArray as unknown as string;
  }
  return row[field] as string;
}

export function localizedList<T extends Record<string, unknown>>(
  row: T,
  field: string,
  locale: Locale,
): string[] {
  if (locale === 'vi' && Array.isArray(row[`${field}Vi`])) return row[`${field}Vi`] as string[];
  return (row[field] as string[]) ?? [];
}
