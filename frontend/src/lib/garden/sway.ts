import { advance, spring, type Spring } from './spring';

interface Stem {
  box: HTMLElement;
  leaf: HTMLElement;
  bend: Spring;
  mirrored: boolean;
  /** Root position inside the box, 0 to 1. */
  root: [number, number];
}

const MAX_BEND = 15;
const PUSH = 34;

/** Turning force of a push at `arm` from the root. Positive turns clockwise on screen. */
export function torque(armX: number, armY: number, pushX: number, pushY: number): number {
  const length = Math.hypot(armX, armY) || 1;
  return (armX * pushY - armY * pushX) / length;
}

/**
 * Makes the plants answer to touch. The pointer pushes whatever it brushes past
 * and each stem springs back on its own. Nothing runs while nothing moves; the
 * breeze is plain CSS.
 */
export function tend(root: HTMLElement): () => void {
  const stems = new Map<HTMLElement, Stem[]>();
  const live = new Set<HTMLElement>();
  const layers = [...root.querySelectorAll<HTMLElement>('[data-depth]')].map((el) => ({
    el,
    depth: Number(el.dataset.depth),
  }));
  const hero = root.querySelector<HTMLElement>('#hero');

  for (const scene of root.querySelectorAll<HTMLElement>('[data-scene]')) {
    stems.set(
      scene,
      [...scene.querySelectorAll<HTMLElement>('[data-plant]')].map((box) => ({
        box,
        leaf: box.querySelector('img')!,
        bend: spring(),
        mirrored: box.dataset.flip === 'true',
        root: box.dataset.above === 'true' ? [0.5, 0.52] : [0.5, 0.95],
      })),
    );
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const scene = target as HTMLElement;
        scene.dataset.live = String(isIntersecting);
        if (isIntersecting) live.add(scene);
        else live.delete(scene);
      }
    },
    { rootMargin: '80px' },
  );
  for (const scene of stems.keys()) observer.observe(scene);

  let frame = 0;
  let last = 0;
  let pointer: { x: number; y: number } | undefined;
  let push = { x: 0, y: 0 };
  let look = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    let moving = false;

    for (const scene of live) {
      for (const stem of stems.get(scene)!) {
        let turn = 0;
        if (pointer && (push.x || push.y)) {
          // The box itself never moves, so this is the plant at rest.
          const box = stem.box.getBoundingClientRect();
          const reach = Math.max(box.width, box.height) / 2;
          const dx = (pointer.x - box.left - box.width / 2) / (reach * 1.05);
          const dy = (pointer.y - box.top - box.height / 2) / (reach * 0.9);
          const near = Math.max(0, 1 - dx * dx - dy * dy);
          if (near > 0 && box.width > 0) {
            // The arm runs from the root to the middle of the plant, as it leans on screen.
            const lean = (Number(stem.box.dataset.turn) * Math.PI) / 180;
            const up = (stem.root[1] - 0.5) * 2 || 0;
            const armX = up > 0.2 ? Math.sin(lean) : dx;
            const armY = up > 0.2 ? -Math.cos(lean) : dy;
            turn = torque(armX, armY, push.x, push.y) * near * PUSH;
          }
        }
        const { bend } = stem;
        if (!turn && Math.abs(bend.x) < 0.02 && Math.abs(bend.vx) < 0.05) {
          if (bend.x) {
            bend.x = bend.vx = 0;
            stem.leaf.style.transform = '';
          }
          continue;
        }
        moving = true;
        advance(bend, turn, 0, dt, MAX_BEND);
        const angle = stem.mirrored ? -bend.x : bend.x;
        stem.leaf.style.transform = `rotate(${angle.toFixed(2)}deg) skewX(${(-angle * 0.45).toFixed(2)}deg)`;
      }
    }

    const fade = Math.exp(-dt * 14);
    push = Math.hypot(push.x, push.y) < 0.4 ? { x: 0, y: 0 } : { x: push.x * fade, y: push.y * fade };
    if (push.x || push.y) moving = true;

    if (layers.length && hero && live.has(hero)) {
      const ease = 1 - Math.exp(-dt * 5);
      look = { x: look.x + (aim.x - look.x) * ease, y: look.y + (aim.y - look.y) * ease };
      if (Math.hypot(aim.x - look.x, aim.y - look.y) > 0.002) moving = true;
      const scroll = window.scrollY;
      for (const { el, depth } of layers) {
        // Far layers follow the eye and lag behind the scroll; near ones do the opposite.
        const y = look.y * depth * 9 + scroll * depth * 0.22;
        el.style.transform = `translate3d(${(look.x * depth * 20).toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    }

    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const brush = (x: number, y: number) => {
    if (pointer) {
      const cap = (v: number) => Math.max(-60, Math.min(60, v));
      push = { x: cap(push.x + (x - pointer.x)), y: cap(push.y + (y - pointer.y)) };
    }
    pointer = { x, y };
    wake();
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    aim.x = (event.clientX / window.innerWidth) * 2 - 1;
    aim.y = (event.clientY / window.innerHeight) * 2 - 1;
    brush(event.clientX, event.clientY);
  };
  const onTouchStart = () => (pointer = undefined);
  const onTouch = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) brush(touch.clientX, touch.clientY);
  };
  const onScroll = () => {
    if (hero && live.has(hero)) wake();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouch);
    window.removeEventListener('scroll', onScroll);
  };
}
