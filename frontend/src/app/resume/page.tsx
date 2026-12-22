import type { Metadata } from 'next';
import { Check, Download, FileJson, FileText, X } from 'lucide-react';
import { ResumeDocument } from '@/components/sections/resume';
import { Button } from '@/components/ui/button';
import { PrintButton } from '@/components/ui/print-button';
import { BackLink, PageHeader } from '@/components/site/page-header';
import { getContent } from '@/lib/data';
import { T } from '@/lib/i18n';
import { jsonLd, pageMeta, profilePageSchema } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Resume — ATS-friendly CV',
  description:
    'Single-column, selectable-text resume with PDF, plain-text and JSON Resume exports. Built for applicant tracking systems and for people.',
  path: '/resume',
});

export default async function ResumePage() {
  const content = await getContent();
  const checks = content.resume.atsChecks;
  const passed = checks.filter((c) => c.pass).length;

  return (
    <div className="pt-[104px]">
      {jsonLd(profilePageSchema(content.profile))}
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <BackLink />

        <PageHeader
          className="no-print mt-6 border-b border-[var(--sage)] pb-8"
          kicker="section.resumeKicker"
          title="section.resume"
          intro="resume.intro"
        >
          <div className="flex max-w-[26rem] flex-wrap gap-2 lg:justify-end">
            <Button asChild size="sm">
              <a href="/api/resume/pdf?variant=resume" download>
                <Download className="h-3.5 w-3.5" />
                <T k="resume.pdf" />
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="/api/resume/pdf?variant=cv" download>
                <Download className="h-3.5 w-3.5" />
                <T k="resume.cvPdf" />
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="/api/resume/txt" download>
                <FileText className="h-3.5 w-3.5" />
                <T k="resume.txt" />
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="/api/resume/json" download>
                <FileJson className="h-3.5 w-3.5" />
                <T k="resume.json" />
              </a>
            </Button>
            <PrintButton />
          </div>
        </PageHeader>

        <div className="mt-8 pb-20">
          <section className="no-print mb-8" aria-labelledby="ats-checks">
            <h2 id="ats-checks" className="font-display text-[20px]">
              <T k="resume.checksPass" vars={{ passed, total: checks.length }} />
            </h2>
            <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4" lang="en">
              {checks.map((check) => (
                <li key={check.label} className="flex items-start gap-2 text-[13px] text-[var(--text-dim)]">
                  {check.pass ? (
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success-ink)]"
                      role="img"
                      aria-label="Pass"
                    />
                  ) : (
                    <X
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--danger-ink)]"
                      role="img"
                      aria-label="Fail"
                    />
                  )}
                  {check.label}
                </li>
              ))}
            </ul>
          </section>
          <ResumeDocument content={content} />
        </div>
      </div>
    </div>
  );
}
