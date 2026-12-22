'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// zod/mini: the same checks for a fraction of the bytes on the homepage.
import * as z from 'zod/mini';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowUpRight, Check, Copy, Download, Loader2, Send } from 'lucide-react';
import { Ledge, Wall } from '@/components/garden/plant';
import { Section, Reveal } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/controls';
import { useLocale, type DictKey } from '@/lib/i18n';
import { API_BASE_URL, API_ENABLED } from '@/lib/data';
import { localized, type Profile, type Social } from '@/content';

/* Messages are dictionary keys, so errors follow the language switch. */
const schema = z.object({
  name: z.string().check(z.minLength(2, 'contact.nameShort')),
  email: z.email('contact.invalidEmail'),
  company: z.optional(z.string()),
  subject: z.string().check(z.minLength(3, 'contact.subjectShort')),
  message: z.string().check(z.minLength(10, 'contact.tooShort')),
  intent: z.enum(['opportunity', 'freelance', 'collaboration', 'question']),
  budget: z.optional(z.string()),
  timeline: z.optional(z.string()),
  website: z.optional(z.string().check(z.maxLength(0))),
});

type FormValues = z.infer<typeof schema>;

export function Contact({ profile, socials }: { profile: Profile; socials: Social[] }) {
  const { t, locale } = useLocale();
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [intent, setIntent] = useState<FormValues['intent']>('opportunity');

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      intent: 'opportunity',
      name: '',
      email: '',
      company: '',
      subject: '',
      message: '',
      website: '',
    },
  });
  const errorFor = (field: keyof FormValues) => {
    const message = errors[field]?.message;
    return message ? t(message as DictKey) : undefined;
  };

  async function onSubmit(values: FormValues) {
    try {
      if (!API_ENABLED) throw new Error('No API in this deployment');
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error('Request failed');
      setSent(true);
      reset();
      setIntent('opportunity');
      toast.success(t('contact.sent'));
    } catch {
      // Graceful degradation: open a prefilled email so the message is never lost.
      const body = encodeURIComponent(
        `${values.message}\n\n— ${values.name}${values.company ? ` (${values.company})` : ''}\n${values.email}`,
      );
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(values.subject)}&body=${body}`;
      toast.message(t(API_ENABLED ? 'contact.offline' : 'contact.byEmail'));
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      toast.message(profile.email);
      return;
    }
    setCopied(true);
    toast.success(t('cta.copied'));
    setTimeout(() => setCopied(false), 2000);
  }

  const links = socials.filter((s) => s.url.startsWith('http'));
  const facts = [
    { label: t('contact.availability'), value: localized(profile as never, 'availability', locale) },
    { label: t('contact.location'), value: profile.location },
    { label: t('contact.response'), value: t('contact.responseTime') },
  ];

  return (
    <Section
      id="contact"
      kicker={t('section.contactKicker')}
      title={t('section.contact')}
      intro={t('contact.intro')}
      scenery={
        <>
          <Ledge name="floor" />
          <Wall name="contact" />
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
        <Reveal className="panel rounded-[var(--radius-leaf)] p-5 sm:p-7">
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[380px] flex-col items-center justify-center text-center"
              >
                <span className="grid h-14 w-14 place-items-center rounded-[50%_50%_50%_12%] border border-[var(--sage)] text-[var(--accent)]">
                  <Check className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl">{t('contact.sent')}</h3>
                <p className="mt-2 max-w-sm text-[14px] text-[var(--text-dim)]">{t('contact.sentBody')}</p>
                <Button variant="outline" size="sm" className="mt-5" onClick={() => setSent(false)}>
                  {t('contact.another')}
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('contact.name')} error={errorFor('name')}>
                    {(props) => (
                      <Input {...props} {...register('name')} placeholder="Linh Phạm" autoComplete="name" />
                    )}
                  </Field>
                  <Field label={t('contact.email')} error={errorFor('email')}>
                    {(props) => (
                      <Input
                        {...props}
                        {...register('email')}
                        type="email"
                        placeholder="you@company.com"
                        autoComplete="email"
                      />
                    )}
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('contact.company')} hint={t('contact.optional')}>
                    {(props) => (
                      <Input
                        {...props}
                        {...register('company')}
                        placeholder={t('contact.companyPlaceholder')}
                        autoComplete="organization"
                      />
                    )}
                  </Field>
                  <div className="flex flex-col">
                    <span className="mono-label mb-1.5 block">{t('contact.intent')}</span>
                    <Select
                      label={t('contact.intent')}
                      value={intent}
                      onChange={(value) => {
                        setIntent(value as FormValues['intent']);
                        setValue('intent', value as FormValues['intent']);
                      }}
                      options={[
                        { value: 'opportunity', label: t('contact.opportunity') },
                        { value: 'freelance', label: t('contact.freelance') },
                        { value: 'collaboration', label: t('contact.collaboration') },
                        { value: 'question', label: t('contact.question') },
                      ]}
                      className="h-[42px] w-full text-sm"
                    />
                  </div>
                </div>

                {intent === 'freelance' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('contact.budget')} hint={t('contact.optional')}>
                      {(props) => <Input {...props} {...register('budget')} placeholder="$3k–6k" />}
                    </Field>
                    <Field label={t('contact.timeline')} hint={t('contact.optional')}>
                      {(props) => (
                        <Input
                          {...props}
                          {...register('timeline')}
                          placeholder={t('contact.timelinePlaceholder')}
                        />
                      )}
                    </Field>
                  </div>
                ) : null}

                <Field label={t('contact.subject')} error={errorFor('subject')}>
                  {(props) => (
                    <Input
                      {...props}
                      {...register('subject')}
                      placeholder={t('contact.subjectPlaceholder')}
                    />
                  )}
                </Field>

                <Field
                  label={t('contact.message')}
                  error={errorFor('message')}
                  hint={t('contact.messageHint')}
                >
                  {(props) => (
                    <Textarea
                      {...props}
                      {...register('message')}
                      rows={4}
                      placeholder={t('contact.messagePlaceholder')}
                    />
                  )}
                </Field>

                {/* Honeypot — invisible to people, irresistible to bots */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                  {...register('website')}
                />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-1">
                  <Button type="submit" size="lg" disabled={isSubmitting} data-track="contact-submit">
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {isSubmitting ? t('contact.sending') : t('contact.send')}
                  </Button>
                  <p className="min-w-[220px] flex-1 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
                    {t('contact.storage')}
                  </p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>

        <Reveal delay={0.06}>
          <h3 className="font-display text-[20px]">{t('contact.direct')}</h3>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={`${t('cta.copy')}: ${profile.email}`}
            className="mt-3 flex w-full items-center gap-2.5 rounded-[var(--radius-leaf)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-3 text-left transition-colors hover:border-[var(--accent)]"
          >
            <span className="min-w-0 flex-1 truncate text-[14px] text-[var(--text)]">{profile.email}</span>
            {copied ? (
              <Check className="h-4 w-4 text-[var(--success-ink)]" />
            ) : (
              <Copy className="h-4 w-4 text-[var(--text-dim)]" />
            )}
          </button>

          <dl className="mt-5 space-y-3.5">
            {profile.phone ? (
              <div>
                <dt className="text-[12.5px] font-medium text-[var(--sage-ink)]">{t('contact.phone')}</dt>
                <dd className="mt-0.5 text-[14px]">
                  <a className="link-underline" href={`tel:${profile.phone.replace(/\s+/g, '')}`}>
                    {profile.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[12.5px] font-medium text-[var(--sage-ink)]">{fact.label}</dt>
                <dd className="mt-0.5 text-[14px] leading-snug text-[var(--text-muted)]">{fact.value}</dd>
              </div>
            ))}
            {links.length > 0 ? (
              <div>
                <dt className="text-[12.5px] font-medium text-[var(--sage-ink)]">{t('contact.elsewhere')}</dt>
                <dd className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
                  {links.map((social) => (
                    <a
                      key={social.platform}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-underline hit-target inline-flex min-h-6 items-center gap-1 text-[var(--accent)]"
                    >
                      {social.label}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </Reveal>
      </div>

      <Reveal className="mt-8 flex flex-col gap-4 rounded-[var(--radius-leaf)] border border-[var(--sage)] px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="max-w-[30rem]">
          <h3 className="font-display text-[18px]">{t('contact.cvTitle')}</h3>
          <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-dim)]">{t('contact.cvBody')}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button asChild data-track="contact-resume">
            <a href="/api/resume/pdf?variant=resume" download>
              <Download className="h-4 w-4" />
              {t('contact.cvDownload')}
            </a>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/resume">{t('contact.cvView')}</Link>
          </Button>
        </div>
      </Reveal>
    </Section>
  );
}
