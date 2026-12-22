import { getContent } from '@/lib/data';
import { toJsonResume } from '@/lib/resume-export';
import { slugify } from '@/lib/utils';

export const revalidate = 300;

export async function GET() {
  const content = await getContent();
  return new Response(JSON.stringify(toJsonResume(content), null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slugify(content.profile.fullName)}-resume.json"`,
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
