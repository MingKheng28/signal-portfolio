'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Check, Clock, Copy, Mail, MapPin, Send, Sparkles } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/controls';
import { useLocale } from '@/lib/i18n';
import { API_BASE_URL } from '@/lib/data';
import type { Profile } from '@/content';

const schema = z.object({
  name: z.string().min(2, 'At least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  company: z.string().optional(),
  subject: z.string().min(3, 'At least 3 characters'),
  message: z.string().min(10, 'Please write at least 10 characters'),
  intent: z.enum(['opportunity', 'freelance', 'collaboration', 'question']),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  website: z.string().max(0).optional(),
});

type FormValues = z.infer<typeof schema>;

export function Contact({ profile }: { profile: Profile }) {
  const { t } = useLocale();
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

  async function onSubmit(values: FormValues) {
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error('Request failed');
      setSent(true);
      reset();
      toast.success(t('contact.sent'));
    } catch {
      // Graceful degradation: open a prefilled email so the message is never lost.
      const body = encodeURIComponent(
        `${values.message}\n\n— ${values.name}${values.company ? ` (${values.company})` : ''}\n${values.email}`,
      );
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(values.subject)}&body=${body}`;
      toast.message('API offline — opened your email client with the message prefilled.');
    }
  }

  async function copyEmail() {
    await navigator.clipboard.writeText(profile.email);
    setCopied(true);
    toast.success(t('cta.copied'));
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Section
      id="contact"
      kicker={t('section.contactKicker')}
      title={t('section.contact')}
      tone="verify"
      intro="Hiring, contracting or comparing notes on a system — all welcome. Every message gets a reply."
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Reveal>
          <div className="panel relative overflow-hidden rounded-[12px] p-5 sm:p-6">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[380px] flex-col items-center justify-center text-center"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-full border border-[var(--color-verify-500)] bg-[color-mix(in_srgb,var(--color-verify-500)_14%,transparent)] text-[var(--color-verify-400)]">
                    <Check className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold">{t('contact.sent')}</h3>
                  <p className="mt-2 max-w-sm text-[13.5px] text-[var(--text-dim)]">
                    Your message is stored and delivered. Expect a reply within 24 hours — usually much
                    sooner.
                  </p>
                  <Button variant="outline" size="sm" className="mt-5" onClick={() => setSent(false)}>
                    Send another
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
                    <Field label={t('contact.name')} error={errors.name?.message}>
                      {(props) => (
                        <Input {...props} {...register('name')} placeholder="Linh Phạm" autoComplete="name" />
                      )}
                    </Field>
                    <Field label={t('contact.email')} error={errors.email?.message}>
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
                    <Field label={t('contact.company')} hint="Optional">
                      {(props) => (
                        <Input
                          {...props}
                          {...register('company')}
                          placeholder="Company or team"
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
                        className="h-[42px] w-full"
                      />
                    </div>
                  </div>

                  {intent === 'freelance' ? (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="grid gap-4 sm:grid-cols-2"
                    >
                      <Field label={t('contact.budget')} hint="Optional range">
                        {(props) => <Input {...props} {...register('budget')} placeholder="$3k–6k" />}
                      </Field>
                      <Field label={t('contact.timeline')} hint="Optional">
                        {(props) => <Input {...props} {...register('timeline')} placeholder="6 weeks" />}
                      </Field>
                    </motion.div>
                  ) : null}

                  <Field label={t('contact.subject')} error={errors.subject?.message}>
                    {(props) => (
                      <Input
                        {...props}
                        {...register('subject')}
                        placeholder="Backend Engineer — Node.js / PostgreSQL"
                      />
                    )}
                  </Field>

                  <Field
                    label={t('contact.message')}
                    error={errors.message?.message}
                    hint="Stack, team, problem — the more specific, the faster the reply."
                  >
                    {(props) => (
                      <Textarea
                        {...props}
                        {...register('message')}
                        rows={6}
                        placeholder="Tell me about the role or the system you are building…"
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

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button type="submit" size="lg" disabled={isSubmitting} data-track="contact-submit">
                      {isSubmitting ? (
                        <Sparkles className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      {isSubmitting ? t('contact.sending') : t('contact.send')}
                    </Button>
                    <span className="font-mono text-[11px] text-[var(--text-faint)]">
                      Stored in PostgreSQL · delivered by email · no third-party form service
                    </span>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>

        <aside className="space-y-4">
          <Reveal delay={0.06}>
            <div className="panel rounded-[12px] p-5">
              <h3 className="mono-label">{t('contact.direct')}</h3>
              <button
                type="button"
                onClick={copyEmail}
                className="mt-3 flex w-full items-center gap-2.5 rounded-[9px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-3 text-left transition-colors hover:border-[var(--accent)]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-[var(--text-muted)]">
                  {profile.email}
                </span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--color-verify-400)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--text-faint)]" />
                )}
              </button>

              <dl className="mt-4 space-y-3 border-t border-[var(--line)] pt-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-pulse-400)]" />
                  <div>
                    <dt className="mono-label">{t('contact.location')}</dt>
                    <dd className="mt-0.5 text-[13px] text-[var(--text-muted)]">{profile.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-forge-400)]" />
                  <div>
                    <dt className="mono-label">{t('contact.response')}</dt>
                    <dd className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                      &lt; 24 hours · {profile.timezone}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="panel rounded-[12px] p-5">
              <h3 className="mono-label">Good first messages</h3>
              <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
                <li>— The role, the stack, and the hardest problem on the team right now.</li>
                <li>— A system you are scaling and where it hurts.</li>
                <li>— A correction to something I wrote. I will thank you and fix it.</li>
              </ul>
            </div>
          </Reveal>
        </aside>
      </div>
    </Section>
  );
}
