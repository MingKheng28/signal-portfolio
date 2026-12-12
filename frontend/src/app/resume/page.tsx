import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Download, FileJson, FileText } from 'lucide-react';
import { ResumeDocument } from '@/components/sections/resume';
import { Button } from '@/components/ui/button';
import { PrintButton } from '@/components/ui/print-button';
import { Badge } from '@/components/ui/card';
import { Reveal } from '@/components/ui/section';
import { getContent } from '@/lib/data';
import { jsonLd, profilePageSchema } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Resume — ATS-friendly CV',
  description:
    'Single-column, selectable-text resume with PDF, plain-text and JSON Resume exports. Built for applicant tracking systems and for humans.',
  alternates: { canonical: '/resume' },
};

export default async function ResumePage() {
  const content = await getContent();
  const checks = content.resume.atsChecks;
  const passed = checks.filter((c) => c.pass).length;

  return (
    <div className="pt-[104px]">
      {jsonLd(profilePageSchema(content.profile))}
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="no-print inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--text-dim)] uppercase transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </Link>

        <Reveal>
          <header className="no-print mt-6 flex flex-wrap items-end justify-between gap-5 border-b border-[var(--line)] pb-7">
            <div className="max-w-xl">
              <span className="mono-label !text-[var(--color-forge-400)]">
                06 — Recruiter-ready in one click
              </span>
              <h1 className="mt-3 font-display text-[clamp(2rem,4.6vw,3rem)] leading-[1.04] font-bold tracking-[-0.035em]">
                Resume
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--text-dim)]">
                One content model, four exports. The document below is the ATS-safe render: single column,
                standard headings, selectable text, no layout tables and no meaning carried by icons.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge tone="success">
                  {passed}/{checks.length} ATS checks pass
                </Badge>
                <Badge tone="signal">{content.resume.targetRole}</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a href="/api/resume/pdf?variant=resume" download>
                  <Download className="h-3.5 w-3.5" />
                  Resume PDF
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="/api/resume/pdf?variant=cv" download>
                  <Download className="h-3.5 w-3.5" />
                  Full CV PDF
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="/api/resume/txt" download>
                  <FileText className="h-3.5 w-3.5" />
                  ATS .txt
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="/api/resume/json" download>
                  <FileJson className="h-3.5 w-3.5" />
                  JSON Resume
                </a>
              </Button>
              <PrintButton />
            </div>
          </header>
        </Reveal>

        <div className="mt-8 pb-20">
          <div className="no-print mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {checks.map((check) => (
              <div
                key={check.label}
                className="flex items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${check.pass ? 'bg-[var(--color-verify-400)]' : 'bg-[var(--color-alert-400)]'}`}
                />
                <span className="truncate text-[12px] text-[var(--text-dim)]">{check.label}</span>
              </div>
            ))}
          </div>
          <ResumeDocument content={content} />
        </div>
      </div>
    </div>
  );
}
