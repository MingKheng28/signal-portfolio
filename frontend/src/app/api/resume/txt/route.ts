import { getContent } from '@/lib/data';
import { toPlainText } from '@/lib/resume-export';

export const revalidate = 300;

export async function GET() {
  const content = await getContent();
  return new Response(toPlainText(content), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${content.profile.handle}-resume-ats.txt"`,
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
