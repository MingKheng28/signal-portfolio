'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Canvas } from '@react-three/fiber';
import { Camera, Dices, Gauge, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, Slider, Toggle } from '@/components/ui/controls';
import { CLUSTER_NAMES, PALETTES, type PaletteName, type SceneParams } from './constellation';
import { seededRandom, cn } from '@/lib/utils';
import { useLocale } from '@/lib/i18n';

const Constellation = dynamic(() => import('./constellation').then((m) => m.Constellation), { ssr: false });

const DEFAULTS: SceneParams = {
  nodes: 96,
  linkDensity: 0.5,
  spin: 0.6,
  packetSpeed: 1,
  bloom: 0.85,
  fog: 0.028,
  particles: 900,
  distance: 14,
  palette: 'signal',
  wireframe: false,
  grid: true,
  dof: false,
  autoRotate: true,
  quality: 1.6,
  seed: 20261212,
};

const STORAGE_KEY = 'signal-scene';

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Static poster used when WebGL is unavailable or motion is reduced. */
function Poster({ palette, seed }: { palette: PaletteName; seed: number }) {
  const points = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({ length: 70 }, (_, i) => ({
      x: 8 + rand() * 84,
      y: 10 + rand() * 80,
      r: 0.5 + rand() * 1.5,
      c: PALETTES[palette].clusters[i % 5]!,
    }));
  }, [palette, seed]);

  const links = useMemo(() => {
    const out: { a: number; b: number }[] = [];
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const dx = points[i]!.x - points[j]!.x;
        const dy = points[i]!.y - points[j]!.y;
        if (Math.sqrt(dx * dx + dy * dy) < 13) out.push({ a: i, b: j });
      }
    }
    return out.slice(0, 150);
  }, [points]);

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Service constellation poster">
      <defs>
        <radialGradient id="poster-glow" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor={PALETTES[palette].clusters[0]} stopOpacity="0.22" />
          <stop offset="100%" stopColor={PALETTES[palette].fog} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={PALETTES[palette].fog} />
      <rect width="100" height="100" fill="url(#poster-glow)" />
      {links.map((link, i) => (
        <line
          key={i}
          x1={points[link.a]!.x}
          y1={points[link.a]!.y}
          x2={points[link.b]!.x}
          y2={points[link.b]!.y}
          stroke={PALETTES[palette].edge}
          strokeWidth="0.18"
          opacity="0.55"
        />
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity="0.92" />
      ))}
    </svg>
  );
}

export function HeroScene() {
  const { t } = useLocale();
  const [params, setParams] = useState<SceneParams>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [mountScene, setMountScene] = useState(false);
  const [supported, setSupported] = useState(true);
  const [fps, setFps] = useState(60);
  const [panelOpen, setPanelOpen] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSupported(hasWebGL() && process.env.NEXT_PUBLIC_ENABLE_3D !== 'false');
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setParams({ ...DEFAULTS, ...(JSON.parse(stored) as Partial<SceneParams>) });
    } catch {
      /* keep defaults */
    }
    if (reduced) setParams((p) => ({ ...p, spin: 0, autoRotate: false, packetSpeed: 0.25 }));
    setReady(true);

    // Defer the WebGL bundle until after first paint so the hero text is never
    // waiting on Three.js. The poster holds the space in the meantime.
    const idle = (
      window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }
    ).requestIdleCallback;
    if (idle) idle(() => setMountScene(true), { timeout: 1200 });
    else setTimeout(() => setMountScene(true), 220);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  }, [params, ready]);

  useEffect(() => {
    if (!ready || !supported || !mountScene) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const tick = () => {
      frames += 1;
      const now = performance.now();
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, supported, mountScene]);

  const set = useCallback(<K extends keyof SceneParams>(key: K, value: SceneParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  }, []);

  const randomize = useCallback(() => {
    const names = Object.keys(PALETTES) as PaletteName[];
    setParams((prev) => ({
      ...prev,
      seed: Math.floor(Math.random() * 1_000_000),
      nodes: 60 + Math.floor(Math.random() * 90),
      linkDensity: Math.round((0.25 + Math.random() * 0.7) * 100) / 100,
      spin: Math.round(Math.random() * 1.6 * 100) / 100,
      packetSpeed: Math.round((0.3 + Math.random() * 2) * 100) / 100,
      bloom: Math.round((0.4 + Math.random() * 1.3) * 100) / 100,
      palette: names[Math.floor(Math.random() * names.length)]!,
    }));
  }, []);

  const exportPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `signal-constellation-${params.palette}-${params.seed}.png`;
    link.click();
  }, [params.palette, params.seed]);

  const palette = PALETTES[params.palette];

  return (
    <div className="relative flex h-full w-full flex-col">
      <div className="relative h-[300px] w-full sm:absolute sm:inset-0 sm:h-full">
        {ready && supported && mountScene ? (
          <Canvas
            dpr={[1, params.quality]}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: 'high-performance',
              preserveDrawingBuffer: true,
            }}
            camera={{ position: [0, 0, DEFAULTS.distance], fov: 46, near: 0.1, far: 120 }}
            onCreated={({ gl }) => {
              canvasRef.current = gl.domElement;
            }}
            className="!absolute inset-0"
          >
            <Constellation params={params} />
          </Canvas>
        ) : (
          <Poster palette={params.palette} seed={params.seed} />
        )}

        {/* Cluster legend — always readable over the scene */}
        <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-1.5 sm:top-6 sm:left-6">
          {CLUSTER_NAMES.map((name, i) => (
            <span
              key={name}
              className="chip !bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop-blur-sm"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: palette.clusters[i], boxShadow: `0 0 8px ${palette.clusters[i]}` }}
              />
              {name}
            </span>
          ))}
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 sm:bottom-6 sm:left-6">
          <span className="chip !bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop-blur-sm">
            <Gauge className="h-3 w-3 text-[var(--color-verify-400)]" />
            {supported ? `${fps} fps` : 'static poster'}
          </span>
          <span className="chip !bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-[var(--color-forge-400)]" />
            {params.nodes} nodes
          </span>
          <span className="chip hidden !bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop-blur-sm sm:inline-flex">
            drag to orbit · wheel to zoom
          </span>
        </div>
      </div>

      {/* Permanent control console — overlays the scene on desktop, sits below it on mobile */}
      <div
        className={cn(
          'relative z-20 w-full shrink-0 border-t border-[var(--line-strong)] sm:absolute sm:top-5 sm:right-5 sm:w-[248px] sm:border-t-0',
          !panelOpen && 'sm:w-auto',
        )}
      >
        <div className="overflow-hidden bg-[color-mix(in_srgb,var(--bg-elevated)_94%,transparent)] sm:rounded-[11px] sm:border sm:border-[var(--line-strong)] sm:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] sm:backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 border-b border-[var(--line)] px-3 py-2.5 text-left transition-colors hover:bg-[var(--surface-2)]"
            aria-expanded={panelOpen}
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="mono-label !text-[var(--text)]">{t('common.controls')}</span>
            </span>
            <span className="font-mono text-[10px] text-[var(--text-faint)]">{panelOpen ? '−' : '+'}</span>
          </button>

          {panelOpen ? (
            <div className="max-h-[240px] space-y-3 overflow-y-auto px-3 py-3 sm:max-h-[min(58dvh,460px)]">
              <Slider
                label="Nodes"
                value={params.nodes}
                min={24}
                max={220}
                step={2}
                onChange={(v) => set('nodes', v)}
              />
              <Slider
                label="Link density"
                value={params.linkDensity}
                min={0}
                max={1}
                step={0.05}
                onChange={(v) => set('linkDensity', v)}
              />
              <Slider
                label="Spin"
                value={params.spin}
                min={0}
                max={2}
                step={0.05}
                onChange={(v) => set('spin', v)}
              />
              <Slider
                label="Packet speed"
                value={params.packetSpeed}
                min={0}
                max={3}
                step={0.1}
                onChange={(v) => set('packetSpeed', v)}
              />
              <Slider
                label="Bloom"
                value={params.bloom}
                min={0}
                max={2.5}
                step={0.05}
                onChange={(v) => set('bloom', v)}
              />
              <Slider
                label="Fog depth"
                value={params.fog}
                min={0}
                max={0.09}
                step={0.002}
                onChange={(v) => set('fog', v)}
              />
              <Slider
                label="Dust"
                value={params.particles}
                min={0}
                max={2600}
                step={100}
                onChange={(v) => set('particles', v)}
              />
              <Slider
                label="Camera distance"
                value={params.distance}
                min={6}
                max={26}
                step={0.5}
                onChange={(v) => set('distance', v)}
              />

              <div className="flex flex-col gap-1.5">
                <span className="mono-label">Palette</span>
                <Select
                  label="Palette"
                  value={params.palette}
                  onChange={(v) => set('palette', v as PaletteName)}
                  options={(Object.keys(PALETTES) as PaletteName[]).map((key) => ({
                    value: key,
                    label: PALETTES[key].label,
                  }))}
                  className="w-full"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="mono-label">Render quality</span>
                <Select
                  label="Render quality"
                  value={String(params.quality)}
                  onChange={(v) => set('quality', Number(v))}
                  options={[
                    { value: '1', label: 'Performance · 1.0×' },
                    { value: '1.6', label: 'Balanced · 1.6×' },
                    { value: '2', label: 'Sharp · 2.0×' },
                  ]}
                  className="w-full"
                />
              </div>

              <div className="space-y-0.5 border-t border-[var(--line)] pt-2">
                <Toggle label="Wireframe" checked={params.wireframe} onChange={(v) => set('wireframe', v)} />
                <Toggle label="Blueprint grid" checked={params.grid} onChange={(v) => set('grid', v)} />
                <Toggle
                  label="Depth of field"
                  checked={params.dof}
                  onChange={(v) => set('dof', v)}
                  hint="Heavier — off by default"
                />
                <Toggle
                  label="Camera drift"
                  checked={params.autoRotate}
                  onChange={(v) => set('autoRotate', v)}
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 border-t border-[var(--line)] pt-2.5">
                <Button
                  size="iconSm"
                  variant="outline"
                  onClick={() => setParams(DEFAULTS)}
                  title={t('common.reset')}
                  aria-label={t('common.reset')}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="iconSm"
                  variant="outline"
                  onClick={randomize}
                  title={t('common.randomize')}
                  aria-label={t('common.randomize')}
                >
                  <Dices className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="iconSm"
                  variant="outline"
                  onClick={exportPng}
                  title={t('common.export')}
                  aria-label={t('common.export')}
                  disabled={!supported}
                >
                  <Camera className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
