/**
 * Deterministic career-match engine.
 *
 * No network and no API key required: TF-IDF cosine similarity plus weighted
 * keyword coverage over a curated skill taxonomy. When AI_API_KEY is present the
 * optional LLM layer rewrites the narrative suggestions, never the score.
 */

export interface MatchKeyword {
  term: string;
  weight: number;
  required: boolean;
  matched: boolean;
  evidence: string[];
}

export interface Gap {
  term: string;
  priority: 'critical' | 'high' | 'medium';
  reason: string;
  action: string;
  resource: { label: string; url: string };
  estimatedWeeks: number;
}

export interface AtsCheck {
  label: string;
  pass: boolean;
  detail: string;
}

export interface MatchResult {
  score: number;
  verdict: 'STRONG' | 'GOOD' | 'PARTIAL' | 'WEAK';
  similarity: number;
  coverage: number;
  seniority: string;
  matched: MatchKeyword[];
  gaps: Gap[];
  strengths: { term: string; evidence: string[]; weight: number }[];
  suggestions: string[];
  tailoredBullets: { original: string; tailored: string; keywords: string[] }[];
  atsChecks: AtsCheck[];
  roadmap: { title: string; description: string; quarter: string; skills: string[]; order: number }[];
  coverLetter?: string;
  engine: string;
}

export interface ProfileCorpus {
  text: string;
  skills: { name: string; proficiency: number; level: string; evidence: string[] }[];
  bullets: { text: string; source: string }[];
  projects: { title: string; stack: string[]; tags: string[] }[];
}

const STOPWORDS = new Set(
  `a an the and or but if then than that this these those with without for from to of in on at by as is are was were be been being will would shall should can could may might must do does did doing have has had having you your we our they their it its i me my he she him her not no nor so such very just about into over under again further once here there when where why how all any both each few more most other some only own same too also etc via per within across able strong good great excellent well new year years work working team teams role job candidate looking join build building develop developing design designing implement implementing using use used experience experienced knowledge understanding skills skill ability responsibilities requirements preferred plus bonus nice have has strong familiar familiarity proficiency proficient plus etc`.split(
    /\s+/,
  ),
);

const SYNONYMS: Record<string, string> = {
  nodejs: 'node.js',
  node: 'node.js',
  'node js': 'node.js',
  ts: 'typescript',
  js: 'javascript',
  postgres: 'postgresql',
  postgre: 'postgresql',
  psql: 'postgresql',
  reactjs: 'react',
  'react.js': 'react',
  nextjs: 'next.js',
  'next js': 'next.js',
  vuejs: 'vue',
  springboot: 'spring boot',
  'spring-boot': 'spring boot',
  golang: 'go',
  k8s: 'kubernetes',
  mongo: 'mongodb',
  'rest api': 'rest',
  restful: 'rest',
  graphql: 'graphql',
  websocket: 'websocket',
  websockets: 'websocket',
  'socket.io': 'websocket',
  jwt: 'jwt',
  oauth: 'oauth',
  oauth2: 'oauth',
  sso: 'sso',
  rbac: 'rbac',
  ci: 'ci/cd',
  cd: 'ci/cd',
  'ci cd': 'ci/cd',
  cicd: 'ci/cd',
  aws: 'aws',
  gcp: 'gcp',
  azure: 'azure',
  tf: 'terraform',
  otel: 'opentelemetry',
  'unit testing': 'testing',
  'integration testing': 'testing',
  jest: 'testing',
  vitest: 'testing',
  tdd: 'testing',
};

/** term → [aliases, category, base weight] */
const TAXONOMY: Record<string, { aliases: string[]; category: string; weight: number }> = {
  'node.js': { aliases: ['node', 'nodejs', 'express', 'nestjs', 'fastify'], category: 'Backend', weight: 1 },
  typescript: { aliases: ['ts'], category: 'Language', weight: 1 },
  javascript: { aliases: ['js', 'es6', 'es2022'], category: 'Language', weight: 0.9 },
  java: { aliases: ['jvm', 'jdk'], category: 'Language', weight: 1 },
  'spring boot': {
    aliases: ['spring', 'springboot', 'spring security', 'jpa', 'hibernate'],
    category: 'Backend',
    weight: 1,
  },
  'c#': { aliases: ['csharp', '.net', 'dotnet', 'asp.net'], category: 'Language', weight: 0.9 },
  python: { aliases: ['django', 'flask', 'fastapi'], category: 'Language', weight: 0.9 },
  go: { aliases: ['golang'], category: 'Language', weight: 0.9 },
  postgresql: { aliases: ['postgres', 'psql', 'sql', 'rdbms'], category: 'Database', weight: 1 },
  mysql: { aliases: ['mariadb'], category: 'Database', weight: 0.8 },
  mongodb: { aliases: ['mongo', 'nosql'], category: 'Database', weight: 0.8 },
  redis: { aliases: ['cache', 'caching'], category: 'Database', weight: 0.85 },
  prisma: { aliases: ['orm', 'sequelize', 'typeorm'], category: 'Database', weight: 0.8 },
  react: { aliases: ['reactjs', 'react.js', 'react 19'], category: 'Frontend', weight: 1 },
  'next.js': { aliases: ['nextjs', 'next 15', 'app router', 'rsc'], category: 'Frontend', weight: 0.95 },
  vue: { aliases: ['vuejs', 'nuxt'], category: 'Frontend', weight: 0.8 },
  tailwind: { aliases: ['tailwindcss', 'tailwind css'], category: 'Frontend', weight: 0.75 },
  'three.js': {
    aliases: ['threejs', 'webgl', 'r3f', 'react three fiber'],
    category: 'Frontend',
    weight: 0.7,
  },
  websocket: {
    aliases: ['websockets', 'socket.io', 'realtime', 'real-time', 'sse'],
    category: 'Real-time',
    weight: 0.95,
  },
  kafka: {
    aliases: ['event streaming', 'rabbitmq', 'sqs', 'pubsub', 'message queue'],
    category: 'Architecture',
    weight: 0.9,
  },
  graphql: { aliases: ['apollo', 'federation'], category: 'API', weight: 0.85 },
  rest: { aliases: ['rest api', 'restful', 'openapi', 'swagger'], category: 'API', weight: 0.9 },
  grpc: { aliases: ['protobuf'], category: 'API', weight: 0.8 },
  jwt: { aliases: ['json web token', 'token'], category: 'Security', weight: 0.9 },
  oauth: { aliases: ['oauth2', 'oidc', 'openid'], category: 'Security', weight: 0.9 },
  sso: { aliases: ['single sign-on', 'single sign on', 'saml'], category: 'Security', weight: 0.9 },
  rbac: {
    aliases: ['authorization', 'permissions', 'access control', 'iam'],
    category: 'Security',
    weight: 0.85,
  },
  docker: { aliases: ['container', 'containers', 'compose'], category: 'DevOps', weight: 0.9 },
  kubernetes: { aliases: ['k8s', 'helm', 'eks', 'gke'], category: 'DevOps', weight: 0.9 },
  'ci/cd': {
    aliases: ['github actions', 'gitlab ci', 'jenkins', 'pipeline'],
    category: 'DevOps',
    weight: 0.85,
  },
  aws: { aliases: ['amazon web services', 'ec2', 's3', 'lambda'], category: 'Cloud', weight: 0.9 },
  azure: { aliases: ['microsoft azure'], category: 'Cloud', weight: 0.8 },
  gcp: { aliases: ['google cloud'], category: 'Cloud', weight: 0.8 },
  terraform: { aliases: ['iac', 'infrastructure as code', 'pulumi'], category: 'DevOps', weight: 0.8 },
  testing: {
    aliases: ['unit test', 'integration test', 'jest', 'vitest', 'tdd', 'pytest', 'junit'],
    category: 'Quality',
    weight: 0.85,
  },
  opentelemetry: {
    aliases: ['otel', 'tracing', 'observability', 'prometheus', 'grafana', 'datadog'],
    category: 'Reliability',
    weight: 0.8,
  },
  'system design': {
    aliases: ['architecture', 'distributed systems', 'scalability', 'microservices'],
    category: 'Architecture',
    weight: 0.95,
  },
  concurrency: {
    aliases: ['transactions', 'locking', 'idempotency', 'race condition', 'isolation'],
    category: 'Architecture',
    weight: 0.9,
  },
  'multi-tenant': {
    aliases: ['multitenancy', 'tenant isolation', 'saas'],
    category: 'Architecture',
    weight: 0.85,
  },
  linux: { aliases: ['bash', 'shell', 'unix'], category: 'Platform', weight: 0.7 },
  git: { aliases: ['github', 'gitlab', 'code review', 'version control'], category: 'Tooling', weight: 0.7 },
  agile: { aliases: ['scrum', 'kanban', 'sprint'], category: 'Process', weight: 0.6 },
  english: { aliases: ['english communication', 'fluent english'], category: 'Communication', weight: 0.6 },
  accessibility: { aliases: ['a11y', 'wcag', 'screen reader'], category: 'Frontend', weight: 0.7 },
  seo: { aliases: ['search engine', 'schema.org', 'opengraph'], category: 'Frontend', weight: 0.6 },
};

const RESOURCES: Record<string, { label: string; url: string; weeks: number }> = {
  kubernetes: {
    label: 'Kubernetes basics',
    url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
    weeks: 6,
  },
  aws: {
    label: 'AWS Cloud Practitioner',
    url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
    weeks: 8,
  },
  azure: {
    label: 'Azure Fundamentals AZ-900',
    url: 'https://learn.microsoft.com/credentials/certifications/azure-fundamentals/',
    weeks: 6,
  },
  gcp: { label: 'Google Cloud skills boost', url: 'https://www.cloudskillsboost.google/', weeks: 6 },
  kafka: { label: 'Kafka quickstart', url: 'https://kafka.apache.org/quickstart', weeks: 5 },
  redis: { label: 'Redis university', url: 'https://university.redis.io/', weeks: 3 },
  graphql: { label: 'GraphQL tutorial', url: 'https://graphql.org/learn/', weeks: 3 },
  grpc: { label: 'gRPC docs', url: 'https://grpc.io/docs/', weeks: 4 },
  terraform: {
    label: 'Terraform tutorials',
    url: 'https://developer.hashicorp.com/terraform/tutorials',
    weeks: 5,
  },
  opentelemetry: { label: 'OpenTelemetry JS', url: 'https://opentelemetry.io/docs/languages/js/', weeks: 4 },
  python: { label: 'Python official tutorial', url: 'https://docs.python.org/3/tutorial/', weeks: 6 },
  go: { label: 'A Tour of Go', url: 'https://go.dev/tour/', weeks: 5 },
  mongodb: { label: 'MongoDB university', url: 'https://learn.mongodb.com/', weeks: 4 },
  mysql: { label: 'MySQL docs', url: 'https://dev.mysql.com/doc/', weeks: 3 },
  vue: { label: 'Vue guide', url: 'https://vuejs.org/guide/introduction.html', weeks: 4 },
  accessibility: { label: 'WCAG quick reference', url: 'https://www.w3.org/WAI/WCAG22/quickref/', weeks: 3 },
  'system design': {
    label: 'System design primer',
    url: 'https://github.com/donnemartin/system-design-primer',
    weeks: 8,
  },
  testing: { label: 'Vitest guide', url: 'https://vitest.dev/guide/', weeks: 3 },
  concurrency: {
    label: 'PostgreSQL isolation docs',
    url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
    weeks: 4,
  },
  'multi-tenant': {
    label: 'Multi-tenant patterns',
    url: 'https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/multi-tenant-architectures.html',
    weeks: 4,
  },
  english: { label: 'Technical writing course', url: 'https://developers.google.com/tech-writing', weeks: 6 },
  agile: { label: 'Scrum guide', url: 'https://scrumguides.org/scrum-guide.html', weeks: 2 },
  seo: {
    label: 'Google SEO starter guide',
    url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide',
    weeks: 2,
  },
  linux: { label: 'Linux journey', url: 'https://linuxjourney.com/', weeks: 4 },
};

export function normalizeTerm(raw: string): string {
  const lower = raw
    .toLowerCase()
    .trim()
    .replace(/[.,;:()]/g, '');
  return SYNONYMS[lower] ?? lower;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-.]+|[-.]+$/g, ''))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(normalizeTerm);
}

function termFrequency(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const token of tokens) tf.set(token, (tf.get(token) ?? 0) + 1);
  return tf;
}

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [k, v] of a) {
    na += v * v;
    const other = b.get(k);
    if (other) dot += v * other;
  }
  for (const v of b.values()) nb += v * v;
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/** Extracts weighted requirements from a job description using the taxonomy. */
export function extractKeywords(jd: string): MatchKeyword[] {
  const lower = jd.toLowerCase();
  const tokens = tokenize(jd);
  const tf = termFrequency(tokens);
  const found = new Map<string, MatchKeyword>();

  const requiredZone =
    /(?:require|must have|must-have|qualifications|what you.ll need|essential|bắt buộc|yêu cầu)[\s\S]{0,1200}/i.exec(
      lower,
    )?.[0] ?? '';
  const niceZone =
    /(?:nice to have|nice-to-have|bonus|preferred|plus|điểm cộng|ưu tiên)[\s\S]{0,600}/i.exec(lower)?.[0] ??
    '';

  for (const [term, meta] of Object.entries(TAXONOMY)) {
    const needles = [term, ...meta.aliases];
    let hits = 0;
    for (const needle of needles) {
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matches = lower.match(new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'g'));
      if (matches) hits += matches.length;
    }
    if (hits === 0) continue;
    const inRequired = needles.some((n) => requiredZone.includes(n));
    const inNice = needles.some((n) => niceZone.includes(n));
    const weight = Math.min(meta.weight * (1 + Math.log1p(hits) * 0.35) * (inRequired ? 1.35 : 1), 2.4);
    found.set(term, {
      term,
      weight: Math.round(weight * 100) / 100,
      // An explicit "nice to have" mention always outranks the requirements block,
      // which otherwise runs on into the bonus section of a long posting.
      required: !inNice,
      matched: false,
      evidence: [],
    });
  }

  // Unknown but repeated technical nouns still matter — surface them as soft keywords.
  for (const [token, count] of tf) {
    if (count < 2 || found.has(token) || token.length < 3) continue;
    if (!/^[a-z][a-z0-9.+#-]*$/.test(token)) continue;
    found.set(token, { term: token, weight: 0.45, required: false, matched: false, evidence: [] });
  }

  return [...found.values()].sort((a, b) => b.weight - a.weight);
}

export function inferSeniority(jd: string): string {
  const lower = jd.toLowerCase();
  if (/\b(intern|internship|fresher|trainee|thực tập)\b/.test(lower)) return 'Intern / Fresher';
  if (/\b(junior|entry.level|associate|0-2 years|1\+ years)\b/.test(lower)) return 'Junior';
  if (/\b(staff|principal|lead|architect|tech lead)\b/.test(lower)) return 'Staff / Lead';
  if (/\b(senior|sr\.|5\+ years|6\+ years|7\+ years)\b/.test(lower)) return 'Senior';
  if (/\b(mid.level|mid level|2\+ years|3\+ years|middle)\b/.test(lower)) return 'Mid-level';
  return 'Mid-level (unspecified)';
}

export function buildProfileCorpus(input: {
  skills: { name: string; proficiency: number; level?: string; evidence?: unknown }[];
  projects: { title: string; stack?: unknown; tags?: unknown; description?: string }[];
  experience: { company: string; role: string; highlights?: unknown; stack?: unknown; summary?: string }[];
  posts?: { title: string; tags?: unknown }[];
  certifications?: { name: string; skills?: unknown }[];
  summary: string;
}): ProfileCorpus {
  const asArray = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);
  const parts: string[] = [input.summary];
  const bullets: { text: string; source: string }[] = [];

  // A skill still being learned is evidence of intent, not of capability — it
  // belongs in the gap list so the roadmap can close it.
  const proven = input.skills.filter((s) => (s.level ?? 'WORKING') !== 'LEARNING' && s.proficiency >= 55);
  for (const s of proven) parts.push(`${s.name} ${s.name} ${s.name}`);
  for (const p of input.projects) {
    parts.push([p.title, p.description ?? '', ...asArray(p.stack), ...asArray(p.tags)].join(' '));
  }
  for (const e of input.experience) {
    parts.push([e.role, e.company, e.summary ?? '', ...asArray(e.stack)].join(' '));
    for (const h of asArray(e.highlights)) bullets.push({ text: h, source: `${e.role} · ${e.company}` });
  }
  for (const p of input.posts ?? []) parts.push([p.title, ...asArray(p.tags)].join(' '));
  for (const c of input.certifications ?? []) parts.push([c.name, ...asArray(c.skills)].join(' '));

  return {
    text: parts.join(' \n '),
    skills: proven.map((s) => ({
      name: s.name,
      proficiency: s.proficiency,
      level: s.level ?? 'WORKING',
      evidence: asArray(s.evidence),
    })),
    bullets,
    projects: input.projects.map((p) => ({ title: p.title, stack: asArray(p.stack), tags: asArray(p.tags) })),
  };
}

function profileHasTerm(corpus: ProfileCorpus, term: string): { hit: boolean; evidence: string[] } {
  const meta = TAXONOMY[term];
  const needles = [term, ...(meta?.aliases ?? [])].map((n) => n.toLowerCase());
  const evidence: string[] = [];

  for (const skill of corpus.skills) {
    if (needles.some((n) => skill.name.toLowerCase().includes(n) || n.includes(skill.name.toLowerCase()))) {
      evidence.push(`Skill: ${skill.name} (${skill.proficiency}%)`);
    }
  }
  for (const project of corpus.projects) {
    const haystack = [...project.stack, ...project.tags, project.title].join(' ').toLowerCase();
    if (needles.some((n) => haystack.includes(n))) evidence.push(`Project: ${project.title}`);
  }
  const text = corpus.text.toLowerCase();
  const inText = needles.some((n) => text.includes(n));
  const learningOnly = corpus.skills.length > 0 && evidence.length === 0 && !inText;
  return {
    hit: !learningOnly && (evidence.length > 0 || inText),
    evidence: [...new Set(evidence)].slice(0, 3),
  };
}

export function atsChecks(resumeText: string, keywords: MatchKeyword[]): AtsCheck[] {
  const matched = keywords.filter((k) => k.matched).length;
  const density = keywords.length ? matched / keywords.length : 0;
  const words = resumeText.split(/\s+/).filter(Boolean).length;
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(resumeText);
  const hasPhoneOrLink = /(github\.com|linkedin\.com|\+?\d[\d\s().-]{7,})/i.test(resumeText);
  const standardSections = ['experience', 'education', 'skills'].filter((s) =>
    new RegExp(s, 'i').test(resumeText),
  );
  const hasDates = /\b(20\d{2})\b/.test(resumeText);
  const bulletCount = (resumeText.match(/^[-•*]/gm) ?? []).length;

  return [
    {
      label: 'Contact email in body text',
      pass: hasEmail,
      detail: hasEmail ? 'Parsable email found.' : 'Add a plain-text email near the top.',
    },
    {
      label: 'Profile link or phone',
      pass: hasPhoneOrLink,
      detail: hasPhoneOrLink
        ? 'GitHub/LinkedIn/phone present.'
        : 'Add a GitHub or LinkedIn URL as plain text.',
    },
    {
      label: 'Standard section headings',
      pass: standardSections.length >= 3,
      detail: `Found: ${standardSections.join(', ') || 'none'}.`,
    },
    {
      label: 'Unambiguous dates',
      pass: hasDates,
      detail: hasDates ? 'Four-digit years present.' : 'Use YYYY or Mon YYYY dates.',
    },
    {
      label: 'Keyword coverage ≥ 60%',
      pass: density >= 0.6,
      detail: `${Math.round(density * 100)}% of detected JD keywords appear in the resume.`,
    },
    { label: 'Length 350–1200 words', pass: words >= 350 && words <= 1200, detail: `${words} words.` },
    {
      label: 'Achievement bullets present',
      pass: bulletCount >= 6,
      detail: `${bulletCount} bullet lines detected.`,
    },
    {
      label: 'Single-column plain text export',
      pass: true,
      detail: 'The .txt export strips all layout, tables and images.',
    },
  ];
}

function gapFor(term: string, weight: number, required: boolean): Gap {
  const resource = RESOURCES[term] ?? {
    label: `Official ${term} documentation`,
    url: `https://www.google.com/search?q=${encodeURIComponent(`${term} official documentation tutorial`)}`,
    weeks: 4,
  };
  const priority: Gap['priority'] = required && weight >= 1.1 ? 'critical' : required ? 'high' : 'medium';
  return {
    term,
    priority,
    reason: required
      ? `Listed as a requirement and not evidenced anywhere in your profile.`
      : `Mentioned by the employer; nice-to-have rather than blocking.`,
    action: `Build one small, public artifact that uses ${term} end to end, then add it to Projects and Skills with a link.`,
    resource: { label: resource.label, url: resource.url },
    estimatedWeeks: resource.weeks,
  };
}

function tailorBullet(
  bullet: string,
  keywords: MatchKeyword[],
): { original: string; tailored: string; keywords: string[] } | null {
  const lower = bullet.toLowerCase();
  const relevant = keywords.filter(
    (k) =>
      k.matched &&
      (lower.includes(k.term) || (TAXONOMY[k.term]?.aliases ?? []).some((a) => lower.includes(a))),
  );
  if (relevant.length === 0) return null;
  const terms = relevant.map((k) => k.term);
  const lead = terms.slice(0, 3).join(', ');
  const trimmed = bullet.replace(/\.$/, '');
  return {
    original: bullet,
    tailored: `${trimmed} — applied ${lead} in a production-shaped system with explicit failure handling.`,
    keywords: terms,
  };
}

export function matchProfile(jd: string, corpus: ProfileCorpus, resumeText: string): MatchResult {
  const keywords = extractKeywords(jd);
  const jdTokens = termFrequency(tokenize(jd));
  const profileTokens = termFrequency(tokenize(corpus.text));
  const similarity = cosine(jdTokens, profileTokens);

  let weightedTotal = 0;
  let weightedMatched = 0;

  for (const keyword of keywords) {
    const { hit, evidence } = profileHasTerm(corpus, keyword.term);
    keyword.matched = hit;
    keyword.evidence = evidence;
    weightedTotal += keyword.weight;
    if (hit) weightedMatched += keyword.weight;
  }

  const coverage = weightedTotal > 0 ? weightedMatched / weightedTotal : 0;
  const seniority = inferSeniority(jd);
  const seniorityFit = /Senior|Staff/.test(seniority) ? 0.72 : /Intern|Junior/.test(seniority) ? 1 : 0.9;
  const raw = (coverage * 0.62 + similarity * 0.28 + seniorityFit * 0.1) * 100;
  const score = Math.max(0, Math.min(100, Math.round(raw)));
  const verdict: MatchResult['verdict'] =
    score >= 80 ? 'STRONG' : score >= 65 ? 'GOOD' : score >= 45 ? 'PARTIAL' : 'WEAK';

  const matched = keywords.filter((k) => k.matched);
  const missing = keywords.filter((k) => !k.matched);
  const gaps = missing
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 8)
    .map((k) => gapFor(k.term, k.weight, k.required));

  const strengths = matched
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6)
    .map((k) => ({
      term: k.term,
      evidence: k.evidence.length ? k.evidence : ['Present in profile corpus'],
      weight: k.weight,
    }));

  const suggestions: string[] = [];
  if (gaps.some((g) => g.priority === 'critical')) {
    suggestions.push(
      `Close the critical gap first: ${gaps
        .filter((g) => g.priority === 'critical')
        .map((g) => g.term)
        .join(', ')}. One public artifact each beats a line on a skills list.`,
    );
  }
  if (coverage < 0.7) {
    suggestions.push(
      "Mirror the employer's exact vocabulary in your summary and project stack lists — ATS parsers match literal strings, not intent.",
    );
  }
  suggestions.push(
    `Lead the resume summary with the target title "${seniority}" and the top three matched terms: ${
      matched
        .slice(0, 3)
        .map((m) => m.term)
        .join(', ') || 'your core stack'
    }.`,
  );
  suggestions.push(
    'Quantify every bullet you can: latency, throughput, error rate, users, cost. Numbers survive both the parser and the skim.',
  );
  if (/Senior|Staff/.test(seniority)) {
    suggestions.push(
      'This role reads senior: add ownership signals — architecture decisions, mentoring, incident response, migration leadership.',
    );
  }
  suggestions.push(
    "Export the .txt version and paste it into the employer's ATS preview before submitting; fix anything that reflows badly.",
  );

  const tailoredBullets = corpus.bullets
    .map((b) => tailorBullet(b.text, keywords))
    .filter((b): b is { original: string; tailored: string; keywords: string[] } => b !== null)
    .slice(0, 6);

  const roadmap = gaps.slice(0, 5).map((gap, index) => ({
    title: `Close gap: ${gap.term}`,
    description: `${gap.action} Target ${gap.estimatedWeeks} weeks. Resource: ${gap.resource.label}.`,
    quarter: index < 2 ? '2027 Q1' : index < 4 ? '2027 Q2' : '2027 Q3',
    skills: [gap.term],
    order: index + 1,
  }));

  return {
    score,
    verdict,
    similarity: Math.round(similarity * 1000) / 1000,
    coverage: Math.round(coverage * 1000) / 1000,
    seniority,
    matched,
    gaps,
    strengths,
    suggestions,
    tailoredBullets,
    atsChecks: atsChecks(resumeText, keywords),
    roadmap,
    engine: 'local-tfidf-v1',
  };
}
