import { ImageResponse } from 'next/og';
import { getContent } from '@/lib/data';

export const runtime = 'nodejs';
export const revalidate = 3600;

export async function GET(request: Request) {
  const content = await getContent();
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title') ?? content.profile.fullName;
  const subtitle = searchParams.get('subtitle') ?? content.profile.role;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#05080c',
        padding: '72px 80px',
        fontFamily: 'sans-serif',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 18% 22%, rgba(34,211,238,0.30), transparent 55%), radial-gradient(circle at 82% 78%, rgba(139,92,246,0.28), transparent 55%), radial-gradient(circle at 60% 20%, rgba(236,72,153,0.16), transparent 50%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(34,211,238,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.07) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, position: 'relative' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            border: '1px solid #24303e',
            background: '#0e141c',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#22d3ee',
            fontSize: 24,
          }}
        >
          ∿
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ color: '#eef3f8', fontSize: 26, letterSpacing: 6, fontWeight: 700 }}>SIGNAL</span>
          <span style={{ color: '#7b8b9c', fontSize: 15, letterSpacing: 3 }}>@{content.profile.handle}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', maxWidth: 900 }}>
        <span style={{ color: '#22d3ee', fontSize: 20, letterSpacing: 4, textTransform: 'uppercase' }}>
          {content.profile.location}
        </span>
        <span
          style={{
            color: '#eef3f8',
            fontSize: title.length > 40 ? 62 : 84,
            fontWeight: 700,
            lineHeight: 1.05,
            marginTop: 18,
            letterSpacing: -2,
          }}
        >
          {title}
        </span>
        <span style={{ color: '#a8b6c4', fontSize: 32, marginTop: 20, lineHeight: 1.35 }}>{subtitle}</span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          {['Node.js', 'TypeScript', 'Spring Boot', 'PostgreSQL', 'React 19'].map((tech) => (
            <span
              key={tech}
              style={{
                border: '1px solid #24303e',
                background: '#0e141c',
                color: '#a8b6c4',
                borderRadius: 999,
                padding: '8px 18px',
                fontSize: 18,
              }}
            >
              {tech}
            </span>
          ))}
        </div>
        <span style={{ color: '#84cc16', fontSize: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: '#84cc16' }} />
          Open to opportunities
        </span>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
