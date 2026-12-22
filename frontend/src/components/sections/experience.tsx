'use client';

import { Ledge, Wall } from '@/components/garden/plant';
import { Section, Reveal } from '@/components/ui/section';
import { useLocale } from '@/lib/i18n';
import { dateRange, yearRange } from '@/lib/utils';
import { localized, localizedList, type Education, type Experience } from '@/content';

/** Timeline node. Filled while the role is still running. */
function Node({ current }: { current: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="absolute top-[5px] left-0 h-[11px] w-[11px] rounded-full border-2 border-[var(--accent)]"
      style={{ background: current ? 'var(--accent)' : 'var(--ground, var(--bg))' }}
    />
  );
}

export function ExperienceSection({
  experience,
  education,
}: {
  experience: Experience[];
  education: Education[];
}) {
  const { t, locale, dateLocale } = useLocale();
  const range = (start: string, end: string | null) =>
    dateRange(start, end, dateLocale, t('experience.present'));

  return (
    <Section
      id="experience"
      kicker={t('section.experienceKicker')}
      title={t('section.experience')}
      intro={t('experience.intro')}
      scenery={
        <>
          <Ledge name="wood" />
          <Wall name="experience" />
        </>
      }
    >
      <ol className="relative space-y-11 before:absolute before:top-3 before:bottom-0 before:left-[5px] before:w-px before:bg-[var(--sage)]">
        {experience.map((role) => (
          <li key={role.id} className="relative pl-8">
            <Node current={role.current} />
            <Reveal className="grid gap-x-10 gap-y-2 md:grid-cols-[210px_minmax(0,1fr)]">
              <div>
                <p className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
                  {range(role.startDate, role.endDate)}
                </p>
                <p className="mt-1 text-[16px] leading-snug font-semibold">{role.company}</p>
                <p className="mt-1 text-[13px] text-[var(--text-dim)]">{role.location}</p>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[23px] leading-snug">
                  {localized(role as never, 'role', locale)}
                </h3>
                <ul className="mt-2 max-w-[44rem] space-y-1.5">
                  {localizedList(role as never, 'highlights', locale)
                    .slice(0, role.current ? 4 : 2)
                    .map((highlight) => (
                      <li
                        key={highlight}
                        className="flex gap-2.5 text-[15px] leading-relaxed text-[var(--text-muted)]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-[50%_50%_50%_0] bg-[var(--sage)]"
                        />
                        {highlight}
                      </li>
                    ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal>
        <h3 className="mt-14 border-t border-[var(--line)] pt-8 font-display text-[26px]">
          {t('experience.education')}
        </h3>
        <ul className="mt-4 grid gap-5 sm:grid-cols-2">
          {education.map((item) => (
            <li key={item.id}>
              <p className="text-[14.5px] font-medium">{localized(item as never, 'institution', locale)}</p>
              <p className="mt-1 text-[13.5px] text-[var(--text-dim)]">
                {localized(item as never, 'degree', locale)}, {localized(item as never, 'field', locale)}
              </p>
              <p className="mt-1 font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
                {yearRange(item.startDate, item.endDate, t('experience.present'), t('experience.expected'))}
              </p>
              {item.grade ? (
                <p className="mt-1 text-[13.5px] text-[var(--text-dim)]">
                  {localized(item as never, 'grade', locale)}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
