import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getContent } from '@/lib/data';
import { WORDMARK_LEAVES, WORDMARK_LETTERS, WORDMARK_RATIO, WORDMARK_VIEWBOX } from '@/lib/wordmark';

export const runtime = 'nodejs';
export const revalidate = 3600;

const MIST = '#E3ECE5';
const CANOPY = '#12301F';
const MUTED = '#2F4B3A';
const FERN = '#2B6538';

/**
 * Satori needs TTF/OTF data, which next/font does not expose. Google Fonts
 * serves a full-charset TTF (Vietnamese included) to clients that don't claim
 * WOFF2 support. Returns null on failure so the card still renders.
 */
async function loadFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`, {
      cache: 'force-cache',
      signal: AbortSignal.timeout(4000),
    }).then((res) => (res.ok ? res.text() : ''));
    const url = css.match(/src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { cache: 'force-cache', signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Keeps long titles and descriptions inside the card. */
const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max))}…`;

/** The plants on the card. Returns null if the file is missing, so the card still renders. */
async function loadPlants(): Promise<string | null> {
  try {
    const file = await readFile(path.join(process.cwd(), 'public/garden/social.png'));
    return `data:image/png;base64,${file.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const [content, display, body, plants] = await Promise.all([
    getContent(),
    loadFont('Bricolage+Grotesque', 700),
    loadFont('Be+Vietnam+Pro', 500),
    loadPlants(),
  ]);
  const { searchParams } = new URL(request.url);
  const title = clip(searchParams.get('title') ?? content.profile.fullName, 90);
  const subtitle = clip(searchParams.get('subtitle') ?? content.profile.role, 130);

  const fonts = [
    ...(body ? [{ name: 'Body', data: body, weight: 500 as const }] : []),
    ...(display ? [{ name: 'Display', data: display, weight: 700 as const }] : []),
  ];

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: MIST,
        fontFamily: 'Body',
      }}
    >
      {plants ? (
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
        <img src={plants} width={520} height={630} style={{ position: 'absolute', right: 0, bottom: 0 }} />
      ) : null}
      <div
        style={{
          width: 800,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 0 60px 68px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* The default card already shows the name in full, so it skips the logo. */}
          {searchParams.has('title') ? (
            <svg width={Math.round(40 * WORDMARK_RATIO)} height="40" viewBox={WORDMARK_VIEWBOX}>
              <path d={WORDMARK_LETTERS} fill={CANOPY} />
              <path d={WORDMARK_LEAVES} fill={FERN} />
            </svg>
          ) : (
            <span style={{ color: FERN, fontSize: 38, fontFamily: 'Display' }}>Portfolio</span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', width: 620 }}>
          <span
            style={{
              color: CANOPY,
              fontFamily: 'Display',
              fontSize: title.length > 45 ? 50 : title.length > 22 ? 68 : 104,
              lineHeight: 1.02,
              letterSpacing: -2.5,
            }}
          >
            {title}
          </span>
          <span
            style={{
              color: MUTED,
              fontSize: subtitle.length > 60 ? 26 : 32,
              marginTop: 24,
              lineHeight: 1.35,
            }}
          >
            {subtitle}
          </span>
        </div>

        <span style={{ color: MUTED, fontSize: 23 }}>{content.profile.location}</span>
      </div>
    </div>,
    // Without `fonts`, next/og falls back to its bundled sans.
    { width: 1200, height: 630, ...(fonts.length ? { fonts } : {}) },
  );
}
