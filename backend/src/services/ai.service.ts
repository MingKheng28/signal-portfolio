import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import type { MatchResult } from './matcher.service.js';

/**
 * Optional narrative layer. The deterministic score never depends on this; when
 * no key is configured the local suggestions are returned unchanged.
 */
export async function enhanceMatch(
  result: MatchResult,
  jd: string,
  profileSummary: string,
): Promise<MatchResult> {
  if (!env.aiEnabled) return result;

  const prompt = [
    'You are a senior technical recruiter. Improve the narrative advice for this candidate.',
    `Target role seniority: ${result.seniority}. Match score: ${result.score}/100 (${result.verdict}).`,
    `Matched skills: ${result.matched.map((m) => m.term).join(', ') || 'none'}.`,
    `Gaps: ${result.gaps.map((g) => g.term).join(', ') || 'none'}.`,
    `Candidate summary: ${profileSummary}`,
    `Job description (truncated): ${jd.slice(0, 2500)}`,
    'Return strict JSON: {"suggestions": string[], "coverLetter": string}. 4-6 suggestions, each one sentence and specific. Cover letter max 180 words, no placeholders.',
  ].join('\n');

  try {
    const res = await fetch(`${env.AI_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.AI_API_KEY}` },
      body: JSON.stringify({
        model: env.AI_MODEL,
        temperature: env.AI_TEMPERATURE,
        max_tokens: env.AI_MAX_TOKENS,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You output only valid JSON. No markdown fences.' },
          { role: 'user', content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`AI provider ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty AI response');
    const parsed = JSON.parse(text) as { suggestions?: string[]; coverLetter?: string };
    return {
      ...result,
      suggestions:
        Array.isArray(parsed.suggestions) && parsed.suggestions.length
          ? parsed.suggestions
          : result.suggestions,
      coverLetter: typeof parsed.coverLetter === 'string' ? parsed.coverLetter : undefined,
      engine: `${result.engine}+${env.AI_MODEL}`,
    } as MatchResult;
  } catch (err) {
    logger.warn({ err }, 'AI enhancement unavailable — using deterministic suggestions');
    if (!env.AI_FALLBACK_LOCAL) throw err;
    return result;
  }
}

export async function generateCoverLetter(
  jd: string,
  profileSummary: string,
  matched: string[],
): Promise<string> {
  if (!env.aiEnabled) {
    return [
      `Dear Hiring Team,`,
      ``,
      `I am applying for this role because the stack overlap is concrete: ${matched.slice(0, 5).join(', ') || 'backend systems, data and delivery'}. ${profileSummary}`,
      ``,
      `My work focuses on the parts that fail quietly — transaction boundaries, tenant isolation and authentication that fails closed. I document architectural decisions so the next engineer can change the system safely, and I ship the interface as well as the API.`,
      ``,
      `I would welcome a conversation about where your team is heading and which of these problems I could own first.`,
      ``,
      `Kind regards,`,
    ].join('\n');
  }
  const result = await enhanceMatch(
    { suggestions: [], coverLetter: '' } as unknown as MatchResult,
    jd,
    profileSummary,
  );
  return result.coverLetter ?? '';
}
