import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { isCard, list, PILLAR_META, pillars, descendants, get } from '../data/graph';
import { hasOwnSpecimen } from '../specimens/Specimens';
import { useStore } from '../store';
import { flyTo, jump } from './camera';
import { Visual } from './Gallery';
import { START_Z } from './space';
import { touch } from './ring';

/**
 * The landing: a darkroom montage of works flashing past while the atlas
 * "loads", the name rising over the last frame, then a zoom through the
 * frame into the carousel.
 */

const TOTAL = list.filter(isCard).length;
const FW = 320, FH = 420;

// two or three works per chapter, interleaved so the montage keeps changing colour
const REEL: string[] = (() => {
  const per = pillars.map((p) => descendants(p.id).filter((n) => isCard(n) && hasOwnSpecimen(n.id)).map((n) => n.id));
  const out: string[] = [];
  for (let r = 0; r < 3; r++)
    per.forEach((ids) => {
      const id = ids[Math.floor(((r * 0.37 + 0.11) % 1) * ids.length)];
      if (id && !out.includes(id)) out.push(id);
    });
  // the last frame sits under the title: end on a poster
  const LAST = 'constructivism';
  if (get(LAST)) return [...out.filter((i) => i !== LAST), LAST];
  return out;
})();

const WORD = 'Yūgen';
type Phase = 'reel' | 'title' | 'ready' | 'exit';

export function Landing() {
  const enter = useStore((s) => s.enter);
  const [phase, setPhase] = useState<Phase>('reel');
  const [frame, setFrame] = useState(0);
  const count = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // the reel: fast cuts that slow down, the counter running alongside
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers: number[] = [];
    let t = 350;
    const cuts = reduce ? 1 : REEL.length;
    for (let i = 0; i < cuts; i++) {
      const at = t;
      timers.push(window.setTimeout(() => setFrame(reduce ? REEL.length - 1 : i), at));
      t += 70 + Math.pow(i / cuts, 3) * 380; // 70ms → 450ms
    }
    const dur = t;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      if (count.current) count.current.textContent = String(Math.round(e * TOTAL)).padStart(3, '0');
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(window.setTimeout(() => setPhase('title'), dur + 100));
    timers.push(window.setTimeout(() => setPhase((p) => (p === 'title' ? 'ready' : p)), dur + 1300));
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = () => {
    if (phaseRef.current === 'exit') return;
    setPhase('exit');
    // the carousel pushes in behind the zoom
    touch();
    jump({ x: 0, y: 0, z: START_Z - 1800 });
    flyTo({ x: 0, y: 0, z: START_Z });
    window.setTimeout(enter, 1500);
  };

  // any deliberate gesture enters once the title is up; Esc / Enter skips the reel
  useEffect(() => {
    const ready = () => phaseRef.current === 'ready' || phaseRef.current === 'title';
    const onKey = (e: KeyboardEvent) => {
      if (['Enter', ' ', 'ArrowDown', 'Escape'].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        go();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (ready() && e.deltaY > 8) go();
    };
    const onMove = (e: PointerEvent) => {
      const el = root.current;
      if (!el) return;
      el.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      el.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    };
    addEventListener('keydown', onKey, true);
    addEventListener('wheel', onWheel);
    addEventListener('pointermove', onMove);
    return () => {
      removeEventListener('keydown', onKey, true);
      removeEventListener('wheel', onWheel);
      removeEventListener('pointermove', onMove);
    };
  }, []);

  const cur = get(REEL[frame]);
  const tint = cur ? PILLAR_META[cur.pillar]?.soft : '#cfc8bd';

  return (
    <div className={`ld ld-${phase}`} ref={root} style={{ ['--c' as string]: tint } as CSSProperties} onClick={() => phase !== 'reel' && go()}>
      <div className="ld-glow" />

      <div className="ld-frame" style={{ width: FW, height: FH }}>
        {REEL.map((id, i) => (
          <div key={id} className={`ld-cut${i === frame ? ' on' : ''}`}>
            <Visual id={id} w={FW} h={FH} />
          </div>
        ))}
        <div className="ld-frame-cap">
          <span>{cur?.name}</span>
          <small>{cur ? PILLAR_META[cur.pillar]?.numeral : ''}</small>
        </div>
      </div>

      <h1 className="ld-word" aria-label={WORD}>
        {[...WORD].map((ch, i) => (
          <span key={i} style={{ ['--i' as string]: i } as CSSProperties}><span>{ch}</span></span>
        ))}
      </h1>

      <div className="ld-def">
        <p>
          <b>yūgen</b> <i>幽玄</i> — <em>n.</em> a profound, half-hidden beauty; the feeling of something deeper than can be said.
        </p>
        <button className="ld-enter" onClick={(e) => { e.stopPropagation(); go(); }}>
          <span>Enter the atlas</span>
          <i>↵</i>
        </button>
      </div>

      <div className="ld-corner tl">幽玄 <span>— Vol. I</span></div>
      <div className="ld-corner tr">An atlas of visual culture</div>
      <div className="ld-corner bl">
        {pillars.map((p) => (
          <i key={p.id} style={{ background: PILLAR_META[p.id].soft }} />
        ))}
        <span>Seven chapters · {TOTAL} works</span>
      </div>
      <div className="ld-corner br">
        <span ref={count}>000</span> / {TOTAL}
      </div>
    </div>
  );
}
