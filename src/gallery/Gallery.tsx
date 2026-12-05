import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatEra, get, isCard, list, PILLAR_META, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import type { TaxNode } from '../data/types';
import { Specimen, hasSpecimen } from '../specimens/Specimens';
import { useStore } from '../store';
import { cam, drift, look, subscribe, travel } from './camera';
import { atEnd, circle, isWarping, open, pushOn } from './nav';
import { EPILOGUE_Z, items, locate, type Item } from './space';
import { Carousel, choose } from './Carousel';
import { inPrologue, snap, spin, touch, turn } from './ring';

const NEAR = -400, FAR = 7600;
const zOf = new Map(items.map((it) => [it.id, it.z]));
zOf.set('__end', EPILOGUE_Z);
const titles = new Set(['__end', ...items.filter((i) => i.kind !== 'card').map((i) => i.id)]);
const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** opacity and fog for an object `d` units ahead of the camera */
const fade = (d: number) => sm(-160, 260, d) * (1 - sm(4600, FAR, d));
const fogOf = (d: number) => sm(900, 6200, d) * 0.9;
/** titles live in a short band so chapters never stack */
const fadeTitle = (d: number) => sm(-120, 320, d) * (1 - sm(1700, 3000, d));

/** first index whose z ≥ v (items are sorted by z) */
function lower(v: number) {
  let lo = 0, hi = items.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (items[m].z < v) lo = m + 1;
    else hi = m;
  }
  return lo;
}

/** A work without a live specimen: its name set as an image. */
export function TypeCover({ n }: { n: TaxNode }) {
  const pal = (n.palette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  const s = PILLAR_META[n.pillar]?.soft ?? '#cfc8bd';
  const bg = pal.length >= 2
    ? `radial-gradient(80% 90% at 15% 10%, ${pal[0]}, transparent 70%), radial-gradient(70% 80% at 95% 95%, ${pal[1]}, transparent 70%), ${pal[2] ?? '#141414'}`
    : `radial-gradient(90% 90% at 20% 0%, ${s}55, transparent 70%), #131313`;
  return (
    <div className="tcv" style={{ background: bg }}>
      <b style={{ fontFamily: n.face ? `'${n.face}', serif` : undefined }}>{n.name}</b>
      <small>{n.era ? formatEra(n) : tierLabel(n)}</small>
    </div>
  );
}

export function Visual({ id, w, h }: { id: string; w: number; h: number }) {
  const n = get(id)!;
  const m = MEDIA[id]?.[0];
  if (m) return <img className="vis-img" src={m} alt="" draggable={false} />;
  if (hasSpecimen(id)) return <Specimen id={id} width={w} height={h} />;
  return <TypeCover n={n} />;
}

const Card = memo(function Card({ it, reg }: { it: Extract<Item, { kind: 'card' }>; reg: (id: string, el: HTMLElement | null) => void }) {
  const n = get(it.id)!;
  return (
    <div
      ref={(el) => reg(it.id, el)}
      className={`g-card${it.depth >= 4 ? ' deep' : ''}`}
      data-id={it.id}
      style={{ width: it.w, height: it.h, transform: `translate3d(${it.x - it.w / 2}px, ${it.y - it.h / 2}px, ${-it.z}px) rotate(${it.tilt}deg)`, ['--c' as string]: PILLAR_META[n.pillar]?.soft } as CSSProperties}
    >
      <div className="g-img">
        <Visual id={it.id} w={it.w} h={it.h} />
        <i className="g-fog" />
      </div>
      <div className="g-cap">
        <span>{n.name}</span>
        <small>{n.era ? formatEra(n) : tierLabel(n)}</small>
      </div>
    </div>
  );
});

function Title({ it, reg }: { it: Exclude<Item, { kind: 'card' }>; reg: (id: string, el: HTMLElement | null) => void }) {
  const n = get(it.id)!;
  const meta = PILLAR_META[n.pillar];
  if (it.kind === 'pillar')
    return (
      <div ref={(el) => reg(it.id, el)} className="g-title g-pillar" style={{ transform: `translate3d(-50%, -50%, ${-it.z}px)`, ['--c' as string]: meta?.soft } as CSSProperties}>
        <b>{meta?.numeral}</b>
        <h2>{n.name}</h2>
        {n.summary && <p>{n.summary}</p>}
      </div>
    );
  return (
    <div ref={(el) => reg(it.id, el)} className="g-title g-domain" style={{ transform: `translate3d(-50%, -50%, ${-it.z}px)`, ['--c' as string]: meta?.soft } as CSSProperties}>
      <small>{meta?.numeral} · {get(n.pillar)?.name}</small>
      <h3>{n.name}</h3>
      {n.era && <span>{formatEra(n)}</span>}
    </div>
  );
}

/** Drifting motes: the corridor's sense of speed. */
function Dust() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const P = Array.from({ length: 260 }, (_, i) => ({ x: (Math.sin(i * 12.9898) * 43758.5453 % 1) * 5000 - 2500, y: (Math.sin(i * 78.233) * 12543.31 % 1) * 3000 - 1500, z: (i / 260) * 6000 }));
    return subscribe(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = innerWidth, H = innerHeight;
      if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#ece7df';
      for (const p of P) {
        const d = ((p.z - cam.z) % 6000 + 6000) % 6000 + 40;
        const f = 1000 / d;
        const sx = W / 2 + (p.x - cam.x) * f, sy = H / 2 + (p.y - cam.y) * f;
        if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
        ctx.globalAlpha = Math.min(0.55, f * 0.5) * sm(0, 600, d);
        const r = Math.max(0.5, Math.min(2.2, f * 1.2));
        ctx.fillRect(sx, sy, r, r);
      }
      ctx.globalAlpha = 1;
    });
  }, []);
  return <canvas className="g-dust" ref={ref} />;
}

export function Gallery() {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const [win, setWin] = useState<[number, number]>([0, 0]);
  const page = useStore((s) => s.page);
  const view = useStore((s) => s.view);
  const entered = useStore((s) => s.entered);
  const active = view === 'gallery' && !page && entered;
  const activeRef = useRef(active);
  activeRef.current = active;

  const reg = (id: string, el: HTMLElement | null) => {
    if (el) els.current.set(id, el);
    else els.current.delete(id);
  };

  // camera → world transform, culling window, fog
  useEffect(() => {
    let prev = '';
    let chapter = '';
    const last = new Map<string, number>();
    return subscribe(() => {
      const w = world.current!;
      w.style.transform = `rotateX(${(-cam.my * 2.2).toFixed(3)}deg) rotateY(${(cam.mx * 3.2).toFixed(3)}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${cam.z}px)`;
      const a = lower(cam.z + NEAR), b = lower(cam.z + FAR);
      const key = `${a}:${b}`;
      if (key !== prev) {
        prev = key;
        setWin([a, b]);
      }
      for (const [id, el] of els.current) {
        const z = zOf.get(id) ?? 0;
        const d = z - cam.z;
        const o = Math.round((titles.has(id) ? fadeTitle(d) : fade(d)) * 100) / 100;
        const f = Math.round(fogOf(d) * 50) / 50;
        const sig = o * 1000 + f;
        if (last.get(id) === sig) continue;
        last.set(id, sig);
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        el.style.setProperty('--f', String(f));
      }
      const { pillar } = locate(cam.z);
      const ch = pillar ?? '';
      if (ch !== chapter) {
        chapter = ch;
        stage.current!.style.setProperty('--glow', ch ? PILLAR_META[ch].soft : '#cfc8bd');
      }
    });
  }, []);

  // input
  useEffect(() => {
    const el = stage.current!;
    let down: { x: number; y: number; id: string | null; ring: number | null; target: EventTarget | null; moved: boolean } | null = null;
    let touchY: number | null = null;
    let hov: string | null = null;
    let acc = 0, accAt = 0, stepAt = 0, spun = false;
    const ringAt = (t: EventTarget | null) => {
      const r = (t as HTMLElement)?.closest?.('[data-ring]') as HTMLElement | null;
      return r ? Number(r.dataset.ring) : null;
    };
    const moved = () => useStore.getState().markMoved();
    const idAt = (t: EventTarget | null) => ((t as HTMLElement)?.closest?.('[data-id]') as HTMLElement | null)?.dataset.id ?? null;

    const onWheel = (e: WheelEvent) => {
      if (!activeRef.current) return;
      e.preventDefault();
      if (isWarping()) return;
      moved();
      const k = e.deltaMode === 1 ? 16 : 1;
      // in the prologue, scrolling turns the carousel one pillar at a time
      if (inPrologue()) {
        const now = performance.now();
        if (now - accAt > 220) acc = 0;
        accAt = now;
        touch();
        acc += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * k;
        if (Math.abs(acc) > 60 && now - stepAt > 420) {
          turn(Math.sign(acc));
          acc = 0;
          stepAt = now;
        }
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.8) return drift(e.deltaX * k * 1.2, 0);
      // at the end of the corridor, pushing on fills the loop and starts again
      if (e.deltaY > 0 && atEnd()) return pushOn((e.deltaY * k) / 1600);
      travel(e.deltaY * k * 2.6);
    };
    const onDown = (e: PointerEvent) => {
      if (!activeRef.current || e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, id: idAt(e.target), ring: ringAt(e.target), target: e.target, moved: false };
      if (e.pointerType === 'touch') touchY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      if (!down) {
        const id = activeRef.current ? idAt(e.target) : null;
        if (id !== hov) {
          if (hov) els.current.get(hov)?.classList.remove('on');
          hov = id;
          if (id) els.current.get(id)?.classList.add('on');
          useStore.getState().hover(id);
          el.style.cursor = id ? 'pointer' : '';
        }
        return;
      }
      const dx = e.movementX, dy = e.movementY;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.moved = true;
      if (!down.moved) return;
      moved();
      if (e.pointerType === 'touch' && touchY !== null) {
        travel((touchY - e.clientY) * 7);
        touchY = e.clientY;
        drift(-dx * 1.4, 0);
      } else if (inPrologue() && Math.abs(e.clientX - down.x) > Math.abs(e.clientY - down.y)) {
        spun = true;
        spin(dx * 0.16);
      } else drift(-dx * 1.6, -dy * 1.6);
    };
    const onUp = () => {
      if (spun) snap();
      spun = false;
      const act = down && !down.moved ? ((down.target as HTMLElement)?.closest?.('[data-act]') as HTMLElement | null)?.dataset.act : null;
      const ri = down && !down.moved ? down.ring : null;
      if (act) {
        down = null;
        if (act === 'again') circle();
        else useStore.getState().setView('index');
        return;
      }
      if (ri !== null) {
        moved();
        choose(ri);
      } else if (down && !down.moved && down.id && get(down.id) && !down.id.startsWith('__')) {
        moved();
        open(down.id);
      }
      down = null;
      touchY = null;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const shown = items.slice(win[0], win[1]);

  return (
    <div className={`g-stage${active ? '' : ' dim'}`} ref={stage}>
      <div className="g-glow" />
      <Dust />
      <div className="g-view">
        <div className="g-world" ref={world}>
          <Carousel />
          <div className="g-title g-end" ref={(el) => reg('__end', el)} style={{ transform: `translate3d(-50%, -50%, ${-EPILOGUE_Z}px)` }}>
            <small>終 &nbsp;·&nbsp; Epilogue</small>
            <h2>Fin.</h2>
            <p>
              Seven chapters, {list.filter(isCard).length} works — from the woodcut to the shader. Every look in here was once the future;
              the next one is being made somewhere right now.
            </p>
            <div className="g-end-acts">
              <button data-act="again">↺ &nbsp;Begin again</button>
              <button data-act="index">Browse the index</button>
            </div>
            <div className="g-end-pull"><i /></div>
            <span className="g-end-cue">Keep scrolling to circle back</span>
          </div>
          {shown.map((it) => (it.kind === 'card' ? <Card key={it.id} it={it} reg={reg} /> : <Title key={it.id} it={it} reg={reg} />))}
        </div>
      </div>
      <div className="g-vignette" />
    </div>
  );
}

