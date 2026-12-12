export interface MatchKeywordPayload {
  term: string;
  weight: number;
  required: boolean;
  matched: boolean;
  evidence: string[];
}

export interface GapPayload {
  term: string;
  priority: 'critical' | 'high' | 'medium';
  reason: string;
  action: string;
  resource: { label: string; url: string };
  estimatedWeeks: number;
}

export interface AtsCheckPayload {
  label: string;
  pass: boolean;
  detail: string;
}

export interface MatchResultPayload {
  score: number;
  verdict: 'STRONG' | 'GOOD' | 'PARTIAL' | 'WEAK';
  similarity: number;
  coverage: number;
  seniority: string;
  matched: MatchKeywordPayload[];
  gaps: GapPayload[];
  strengths: { term: string; evidence: string[]; weight: number }[];
  suggestions: string[];
  tailoredBullets: { original: string; tailored: string; keywords: string[] }[];
  atsChecks: AtsCheckPayload[];
  roadmap: { title: string; description: string; quarter: string; skills: string[]; order: number }[];
  coverLetter?: string;
  engine: string;
  reportId?: string | null;
  resumeText?: string;
}
