'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { BookOpen, Compass, Hammer, Heart, Quote } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { localized, type Profile } from '@/content';

const NOW_ICONS = [Hammer, Compass, BookOpen, Heart];

export function About({ profile }: { profile: Profile }) {
  const { t, locale } = useLocale();
  const paragraphs = localized(profile as never, 'longBio', locale).split('\n\n');

  return (
    <Section id="about" kicker={t('section.aboutKicker')} title={t('section.about')} tone="signal">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div>
          <Reveal>
            <div className="flex items-start gap-5">
              <div className="relative hidden shrink-0 sm:block">
                <div className="absolute -inset-1.5 rounded-[14px] bg-gradient-to-br from-[var(--color-signal-500)] via-[var(--color-data-500)] to-[var(--color-pulse-500)] opacity-45 blur-[6px]" />
                <Image
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  width={104}
                  height={104}
                  className="relative rounded-[12px] border border-[var(--line-strong)] object-cover"
                  unoptimized
                />
              </div>
              <p className="text-[16.5px] leading-[1.75] text-[var(--text-muted)]">
                {localized(profile as never, 'summary', locale)}
              </p>
            </div>
          </Reveal>

          <div className="mt-8 space-y-5 border-l border-[var(--line)] pl-6">
            {paragraphs.map((paragraph, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className="text-[15px] leading-[1.8] text-[var(--text-dim)]">{paragraph}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <h3 className="mono-label mt-10">{t('about.values')}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {profile.values.map((value, i) => (
                <motion.div
                  key={value.title}
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="panel relative overflow-hidden rounded-[10px] p-4"
                >
                  <span
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{
                      background: [
                        'var(--color-signal-400)',
                        'var(--color-forge-400)',
                        'var(--color-verify-400)',
                      ][i % 3],
                    }}
                  />
                  <span className="font-mono text-[10px] text-[var(--text-faint)]">0{i + 1}</span>
                  <h4 className="mt-1.5 font-display text-[14.5px] leading-snug font-semibold">
                    {locale === 'vi' ? value.titleVi : value.title}
                  </h4>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-dim)]">
                    {locale === 'vi' ? value.bodyVi : value.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="mt-9 flex flex-wrap items-center gap-2">
              <span className="mono-label mr-1">{t('about.interests')}</span>
              {profile.interests.map((interest) => (
                <span key={interest} className="chip">
                  {interest}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        <aside className="lg:sticky lg:top-[96px] lg:self-start">
          <Reveal delay={0.08}>
            <div className="panel rounded-[12px] p-5">
              <h3 className="mono-label">{t('about.now')}</h3>
              <ul className="mt-4 space-y-3.5">
                {profile.nowItems.map((item, i) => {
                  const Icon = NOW_ICONS[i % NOW_ICONS.length]!;
                  return (
                    <li key={item.label} className="flex gap-3">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[7px] border border-[var(--line)] bg-[var(--surface-2)] text-[var(--accent)]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="mono-label block">
                          {locale === 'vi' ? item.labelVi : item.label}
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-[var(--text-muted)]">
                          {item.value}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <h3 className="mono-label">{t('about.languages')}</h3>
                <ul className="mt-3 space-y-2">
                  {profile.languages.map((language) => (
                    <li key={language.name} className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="text-[var(--text-muted)]">
                        {locale === 'vi' ? language.nameVi : language.name}
                      </span>
                      <Badge tone="signal">{locale === 'vi' ? language.levelVi : language.level}</Badge>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <h3 className="mono-label">{t('about.facts')}</h3>
                <ul className="mt-3 space-y-2.5">
                  {profile.funFacts.map((fact) => (
                    <li
                      key={fact}
                      className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--text-dim)]"
                    >
                      <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[var(--color-pulse-400)]" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </aside>
      </div>
    </Section>
  );
}
