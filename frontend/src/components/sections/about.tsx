'use client';

import Image from 'next/image';
import { Wall } from '@/components/garden/plant';
import { PlantPhoto } from '@/components/ui/botanical';
import { Section, Reveal } from '@/components/ui/section';
import { useLocale } from '@/lib/i18n';
import { localized, localizedList, type Certification, type Profile, type Stat } from '@/content';

export function About({
  profile,
  certifications,
  stats,
}: {
  profile: Profile;
  certifications: Certification[];
  stats: Stat[];
}) {
  const { t, locale } = useLocale();
  const vi = locale === 'vi';
  const bio = localized(profile as never, 'longBio', locale).split('\n\n');
  // Two paragraphs at most: how it started, and how the work gets done.
  const paragraphs = bio.length > 2 ? [bio[0]!, bio[bio.length - 1]!] : bio;

  return (
    <Section
      id="about"
      kicker={t('section.aboutKicker')}
      title={t('section.about')}
      scenery={<Wall name="about" />}
    >
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div className="min-w-0">
          <Reveal>
            <p className="max-w-[40rem] font-display text-[clamp(1.3rem,2.1vw,1.7rem)] leading-[1.42] font-medium text-[var(--text)]">
              {localized(profile as never, 'summary', locale)}
            </p>
          </Reveal>
          <Reveal className="mt-7 max-w-[40rem] space-y-4">
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-[15.5px] leading-[1.75] text-[var(--text-muted)]">
                {paragraph}
              </p>
            ))}
          </Reveal>
          <Reveal>
            <dl className="mt-9 flex flex-wrap gap-x-12 gap-y-5">
              {stats.slice(0, 4).map((stat) => {
                const label = vi ? stat.labelVi : stat.label;
                return (
                  <div key={stat.label} className="relative flex flex-col">
                    <dt className="order-last mt-1 text-[13.5px] text-[var(--text-dim)]">
                      {stat.hint?.startsWith('github.com/') ? (
                        <a
                          href={`https://${stat.hint}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-[var(--sage)] underline-offset-3 transition-colors after:absolute after:inset-0 hover:text-[var(--accent)]"
                        >
                          {label}
                        </a>
                      ) : (
                        label
                      )}
                    </dt>
                    <dd className="font-display text-[2.2rem] leading-none font-bold tabular-nums">
                      {stat.value}
                      {stat.suffix}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Reveal>
        </div>

        {/* The portrait: a square-cut plate, with dark foliage behind it. */}
        <Reveal className="relative mx-auto w-full max-w-[250px] sm:max-w-[320px] lg:max-w-[340px]">
          <PlantPhoto
            name="calathea-2"
            className="absolute -right-[24%] bottom-[9%] hidden w-[72%] max-w-none brightness-[0.72] xl:block"
          />
          <figure className="relative overflow-hidden rounded-[6px] bg-[#1f472d] shadow-[var(--shadow-lift)]">
            <Image
              src={profile.avatarUrl}
              alt={profile.fullName}
              width={460}
              height={460}
              sizes="340px"
              className="aspect-[4/5] w-full object-cover"
            />
            <figcaption className="border-t-4 border-[#4f9a5f] px-5 py-4">
              <span className="block font-display text-[21px] leading-tight font-bold text-[#f5f9f5]">
                {profile.fullName}
              </span>
              <span className="mt-1 block text-[14px] text-[#b9cfbe]">{profile.role}</span>
            </figcaption>
          </figure>
        </Reveal>
      </div>

      {/* Evidence stays in view; the personal detail folds away to keep the page short. */}
      <Reveal className="mt-12 rounded-[28px_28px_28px_6px] bg-[var(--surface)] p-6 sm:p-8">
        <h3 className="font-display text-[19px]">{t('section.certifications')}</h3>
        <ul className="mt-3 grid gap-x-10 gap-y-3 sm:grid-cols-2">
          {certifications.map((cert) => (
            <li key={cert.id} className="text-[14px] leading-snug">
              {cert.credentialUrl ? (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-underline text-[var(--text-muted)] hover:text-[var(--accent)]"
                >
                  {localized(cert as never, 'name', locale)}
                </a>
              ) : (
                <span className="text-[var(--text-muted)]">{localized(cert as never, 'name', locale)}</span>
              )}
              <span className="mt-0.5 block text-[13px] text-[var(--text-dim)]">
                {[localized(cert as never, 'issuer', locale), new Date(cert.issuedAt).getUTCFullYear()]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </li>
          ))}
        </ul>
      </Reveal>

      <details className="group mt-6">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 text-[14px] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] [&::-webkit-details-marker]:hidden">
          <span className="transition-transform group-open:rotate-90" aria-hidden="true">
            ›
          </span>
          {t('about.more')}
        </summary>
        <h3 className="mt-8 font-display text-[26px]">{t('about.values')}</h3>
        <ul className="mt-5 grid gap-x-10 gap-y-7 sm:grid-cols-3">
          {profile.values.map((value) => (
            <li key={value.title} className="border-t-2 border-[var(--accent)] pt-4">
              <h4 className="font-display text-[19px] leading-snug">{vi ? value.titleVi : value.title}</h4>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-muted)]">
                {vi ? value.bodyVi : value.body}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-[19px]">{t('about.now')}</h3>
            <dl className="mt-3 space-y-3">
              {profile.nowItems.map((item) => (
                <div key={item.label}>
                  <dt className="text-[13px] font-medium text-[var(--sage-ink)]">
                    {vi ? item.labelVi : item.label}
                  </dt>
                  <dd className="mt-0.5 text-[14px] leading-snug text-[var(--text-muted)]">
                    {(vi && item.valueVi) || item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="font-display text-[19px]">{t('about.languages')}</h3>
            <dl className="mt-3 space-y-2 text-[14px]">
              {profile.languages.map((language) => (
                <div key={language.name} className="flex justify-between gap-3">
                  <dt className="text-[var(--text-muted)]">{vi ? language.nameVi : language.name}</dt>
                  <dd className="text-right text-[var(--text-dim)]">
                    {vi ? language.levelVi : language.level}
                  </dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-7 font-display text-[19px]">{t('about.interests')}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-muted)]">
              {localizedList(profile as never, 'interests', locale).join(', ')}
            </p>
          </div>
        </div>
      </details>
    </Section>
  );
}
