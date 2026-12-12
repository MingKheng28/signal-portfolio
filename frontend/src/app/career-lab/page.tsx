import type { Metadata } from 'next';
import { CareerLab } from '@/components/career/career-lab';
import { getContent } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Career Lab — JD match, skill gaps and roadmap',
  description:
    'Paste a job description and get an ATS-aware match score against your GitHub-derived profile, the skill gaps that block you, tailored resume bullets and a generated development roadmap.',
  alternates: { canonical: '/career-lab' },
};

export default async function CareerLabPage() {
  const content = await getContent();
  return <CareerLab content={content} />;
}
