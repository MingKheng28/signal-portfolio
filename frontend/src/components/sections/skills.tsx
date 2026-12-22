'use client';

import { Ledge } from '@/components/garden/plant';
import { Section, Reveal } from '@/components/ui/section';
import { useLocale, type DictKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Skill } from '@/content';

/** Surface to bedrock: what people see first, down to what everything stands on. */
const DEPTH = [
  'FRONTEND',
  'BACKEND',
  'LANGUAGE',
  'SECURITY',
  'ARCHITECTURE',
  'TESTING',
  'DEVOPS',
  'TOOLING',
  'SOFT',
  'DATABASE',
];
const depthOf = (category: string) => (DEPTH.indexOf(category) + DEPTH.length) % DEPTH.length;

const LEVELS = ['LEARNING', 'WORKING', 'ADVANCED', 'EXPERT'] as const;

/** One to four dots, decorative: the level is always spelled out beside them or for screen readers. */
function Dots({ level }: { level: Skill['level'] }) {
  const filled = LEVELS.indexOf(level) + 1;
  return (
    <span className="flex gap-[3px]" aria-hidden="true">
      {LEVELS.map((name, i) => (
        <span
          key={name}
          className={cn(
            'h-[5px] w-[5px] rounded-full',
            i < filled ? 'bg-[var(--accent)]' : 'bg-[var(--line-strong)]',
          )}
        />
      ))}
    </span>
  );
}

export function Skills({ skills }: { skills: Skill[] }) {
  const { t } = useLocale();
  const categories = [...new Set(skills.map((s) => s.category))].sort((a, b) => depthOf(a) - depthOf(b));
  // The legend lists only levels that some skill actually claims.
  const used = LEVELS.filter((level) => skills.some((s) => s.level === level));

  return (
    <Section
      id="skills"
      dense
      kicker={t('section.skillsKicker')}
      title={t('section.skills')}
      scenery={<Ledge name="stone" />}
      aside={
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {used.map((level) => (
            <li key={level} className="flex items-center gap-2 text-[12.5px] text-[var(--text-dim)]">
              <Dots level={level} />
              {t(`level.${level}` as DictKey)}
            </li>
          ))}
        </ul>
      }
    >
      <Reveal>
        <dl className="overflow-hidden rounded-[28px_28px_28px_6px]">
          {categories.map((category, i) => (
            <div
              key={category}
              className="grid items-center gap-x-8 gap-y-2.5 px-5 py-4 sm:grid-cols-[170px_minmax(0,1fr)] sm:px-7"
              style={{
                // Each stratum is darker than the one above it.
                background: `color-mix(in srgb, #7fae88 ${Math.round(26 - (22 * i) / categories.length)}%, var(--ground, var(--surface)))`,
              }}
            >
              <dt className="font-display text-[20px] font-semibold">{t(`skill.${category}` as DictKey)}</dt>
              <dd>
                <ul className="flex flex-wrap gap-1.5">
                  {skills
                    .filter((s) => s.category === category)
                    .sort((a, b) => b.proficiency - a.proficiency)
                    .map((skill) => (
                      <li
                        key={skill.slug}
                        className="chip border-transparent bg-[rgb(5_14_9/0.38)] text-[13px] text-[var(--text)]"
                      >
                        {skill.name}
                        <Dots level={skill.level} />
                        <span className="sr-only">{t(`level.${skill.level}` as DictKey)}</span>
                      </li>
                    ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  );
}
