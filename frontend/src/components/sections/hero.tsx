'use client';

import Image from 'next/image';
import { ArrowDown, Download } from 'lucide-react';
import { Plant } from '@/components/garden/plant';
import { Button } from '@/components/ui/button';
import { HERO, OVERHANG } from '@/lib/garden/layout';
import { useLocale } from '@/lib/i18n';
import { slugify } from '@/lib/utils';
import { localized, type Profile } from '@/content';

/**
 * A clearing seen through the mouth of the jar. The name stands between two
 * depths of planting, so the front leaves grow across it.
 */
export function Hero({ profile }: { profile: Profile }) {
  const { t, locale } = useLocale();
  // "Vy Nguyễn" stands small above "Minh Khang"; a name that does not end that way is set whole.
  const given =
    profile.givenName && profile.fullName.endsWith(profile.givenName) ? profile.givenName : profile.fullName;
  const lead = profile.fullName.slice(0, -given.length).trim();

  return (
    <section id="hero" data-scene className="hero">
      <div className="hero-clip" aria-hidden="true">
        <div data-depth="0.9" className="hero-layer hero-far">
          <Image src="/garden/ledges/far.webp" alt="" fill priority sizes="110vw" />
        </div>
        <div data-depth="0.5" className="hero-layer hero-middle no-print">
          {HERO.middle.map((slot, i) => (
            <Plant key={i} slot={slot} index={i} priority={!slot.wide} />
          ))}
        </div>
      </div>

      <h1 className="hero-name">
        {lead ? <span className="hero-name-lead">{lead} </span> : null}
        {given}
      </h1>

      <div className="hero-clip hero-clip-front no-print" aria-hidden="true">
        <div data-depth="0.12" className="hero-layer">
          {HERO.front.map((slot, i) => (
            <Plant key={i} slot={slot} index={i + 3} priority={!slot.wide} />
          ))}
        </div>
        <div data-depth="-0.15" className="hero-layer hero-overhang">
          {OVERHANG.map((slot, i) => (
            <Plant key={i} slot={slot} index={i + 5} from="top" priority={!slot.wide} />
          ))}
        </div>
      </div>

      <Image
        src="/garden/ledges/canopy.webp"
        alt=""
        width={2400}
        height={800}
        priority
        sizes="(min-width: 1000px) 100vw, 1000px"
        className="hero-ledge no-print"
      />

      <div className="hero-copy">
        <p className="text-[clamp(1.08rem,1.5vw,1.3rem)] leading-relaxed font-medium text-balance text-[var(--text)]">
          {localized(profile as never, 'headline', locale)}. {t('hero.story')}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {/* What a recruiter came for first, then the same resume the navigation offers. */}
          <Button asChild size="lg" data-track="hero-work">
            <a href="#work">
              <ArrowDown className="h-4 w-4" />
              {t('cta.work')}
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="bg-[var(--surface)]"
            data-track="hero-resume"
          >
            <a href={profile.resumeUrl} download={`${slugify(profile.fullName)}-resume.pdf`}>
              <Download className="h-4 w-4" />
              {t('cta.resume')}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
