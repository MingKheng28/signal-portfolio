'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Section, Reveal } from '@/components/ui/section';
import { RadarChart } from '@/components/ui/charts';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/controls';
import { useLocale } from '@/lib/i18n';
import type { Skill } from '@/content';

const CATEGORY_LABEL: Record<string, string> = {
  LANGUAGE: 'Languages',
  BACKEND: 'Backend',
  FRONTEND: 'Frontend',
  DATABASE: 'Data',
  DEVOPS: 'DevOps',
  TESTING: 'Quality',
  SECURITY: 'Security',
  ARCHITECTURE: 'Architecture',
  TOOLING: 'Tooling',
  SOFT: 'Communication',
};

const LEVEL_TONE: Record<string, string> = {
  EXPERT: 'var(--color-verify-400)',
  ADVANCED: 'var(--color-signal-400)',
  WORKING: 'var(--color-forge-400)',
  LEARNING: 'var(--color-data-400)',
};

export function Skills({ skills }: { skills: Skill[] }) {
  const { t } = useLocale();
  const [category, setCategory] = useState('all');

  const categories = useMemo(() => {
    const present = [...new Set(skills.map((s) => s.category))];
    return ['all', ...present];
  }, [skills]);

  const filtered = useMemo(
    () =>
      (category === 'all' ? skills : skills.filter((s) => s.category === category))
        .slice()
        .sort((a, b) => b.proficiency - a.proficiency),
    [skills, category],
  );

  const radarData = useMemo(() => {
    const groups = new Map<string, { total: number; count: number }>();
    for (const skill of skills) {
      const entry = groups.get(skill.category) ?? { total: 0, count: 0 };
      entry.total += skill.proficiency;
      entry.count += 1;
      groups.set(skill.category, entry);
    }
    return [...groups.entries()]
      .map(([name, { total, count }]) => ({
        name: CATEGORY_LABEL[name] ?? name,
        value: Math.round(total / count),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [skills]);

  return (
    <Section
      id="skills"
      kicker={t('section.skillsKicker')}
      title={t('section.skills')}
      tone="verify"
      intro="Proficiency is self-assessed and backed by the repositories listed under each skill — not a badge collection."
      aside={
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList>
            {categories.map((cat) => (
              <TabsTrigger key={cat} value={cat}>
                {cat === 'all' ? t('skills.all') : (CATEGORY_LABEL[cat] ?? cat)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
    >
      <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <motion.ul layout className="grid gap-2.5 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((skill) => (
                <motion.li
                  key={skill.slug}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="panel group relative overflow-hidden rounded-[10px] px-4 py-3.5"
                >
                  <div
                    className="absolute inset-y-0 left-0 w-[2px] opacity-70 transition-opacity group-hover:opacity-100"
                    style={{ background: skill.color ?? 'var(--accent)' }}
                  />
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-[14.5px] font-semibold">{skill.name}</span>
                    <span
                      className="font-mono text-[11px] tabular-nums"
                      style={{ color: LEVEL_TONE[skill.level] }}
                    >
                      {skill.proficiency}%
                    </span>
                  </div>
                  <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: skill.color ?? 'var(--accent)',
                        boxShadow: `0 0 10px -2px ${skill.color ?? 'var(--accent)'}`,
                      }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.proficiency}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <p className="mt-2.5 text-[12.5px] leading-snug text-[var(--text-dim)]">{skill.blurb}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.1em] text-[var(--text-faint)] uppercase">
                    <span style={{ color: LEVEL_TONE[skill.level] }}>{skill.level}</span>
                    <span>
                      {skill.years} {t('skills.years')}
                    </span>
                    {skill.evidence.length > 0 ? (
                      <span className="truncate text-[var(--text-dim)]" title={skill.evidence.join(', ')}>
                        {t('skills.evidence')}: {skill.evidence.slice(0, 2).join(' · ')}
                      </span>
                    ) : null}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </div>

        <aside className="lg:sticky lg:top-[96px] lg:self-start">
          <Reveal delay={0.08}>
            <div className="panel rounded-[12px] p-5">
              <h3 className="mono-label">Capability shape</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
                Mean proficiency per discipline. Backend and data lead; platform and observability are the
                active growth edge.
              </p>
              <div className="mt-3">
                <RadarChart data={radarData} size={264} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-3">
                {Object.entries(LEVEL_TONE).map(([level, color]) => (
                  <span
                    key={level}
                    className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] text-[var(--text-dim)] uppercase"
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                    {level}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </aside>
      </div>
    </Section>
  );
}
