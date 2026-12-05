import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { descendants, isCard, PILLAR_META, pillars } from '../data/graph';
import { hasOwnSpecimen } from '../specimens/Specimens';
import { cam, subscribe } from './camera';
import { Visual } from './Gallery';
import { goTo } from './nav';
import { frontIndex, onFront, ring, RING_CZ, RING_FRONT, RING_R, setFront, STEP } from './ring';

const PW = 500, PH = 680;

const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Per pillar: its works, sections, and four works to stand for it. */
const DATA = pillars.map((p) => {
  const works = descendants(p.id).filter((n) => isCard(n));
  const live = works.filter((n) => hasOwnSpecimen(n.id));
  const pool = live.length >= 4 ? live : works;
  const pick = [0, 0.27, 0.52, 0.78].map((f) => pool[Math.floor(f * pool.length)]?.id).filter(Boolean) as string[];
  return { p, works: works.length, sections: p.children.length, pick };
});

/** Enter the pillar in front, or turn another one to the front. */
export function choose(i: number) {
  if (i === frontIndex()) goTo(pillars[i].id);
  else setFront(i);
}

export function Carousel() {
  const group = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const extras = useRef<HTMLDivElement>(null);
  const [front, setFrontState] = useState(0);

  useEffect(() => onFront(setFrontState), []);

  useEffect(() => {
    const last: string[] = [];
    let lastX = '';
    return subscribe(() => {
      if (group.current) group.current.style.transform = `translate3d(0, 0, ${-RING_CZ}px) rotateY(${ring.rot.toFixed(3)}deg)`;
      panels.current.forEach((el, i) => {
        if (!el) return;
        const th = ((i * STEP + ring.rot) * Math.PI) / 180;
        const c = Math.cos(th);
        const d = RING_CZ - RING_R * c - cam.z;
        // panels fade as the camera flies through them; the far side sinks into the dark
        const o = Math.round(sm(-200, 380, d) * sm(-0.55, 0.15, c) * 100) / 100;
        const f = Math.round(Math.min(0.92, (1 - c) * 0.55 + sm(2600, 5200, d) * 0.6) * 50) / 50;
        const sig = `${o}|${f}`;
        if (last[i] === sig) return;
        last[i] = sig;
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        el.style.setProperty('--f', String(f));
      });
      const x = String(Math.round(sm(-200, 600, RING_FRONT - cam.z) * 100) / 100);
      if (extras.current && x !== lastX) {
        lastX = x;
        // opacity on a preserve-3d parent would flatten it, so fade each plane
        for (const c of extras.current.children as HTMLCollectionOf<HTMLElement>) {
          c.style.opacity = x;
          c.style.visibility = x === '0' ? 'hidden' : 'visible';
        }
      }
    });
  }, []);

  const fp = DATA[front];
  const meta = PILLAR_META[fp.p.id];

  return (
    <>
      <div className="rg-extras" ref={extras}>
        <div className="rg-word" style={{ transform: `translate3d(-50%, -50%, ${-(RING_CZ + 900)}px)` }}>Yūgen</div>
        <div className="rg-kicker" style={{ transform: `translate3d(-50%, ${-PH / 2 - 90}px, ${-RING_FRONT}px)` }}>
          幽玄 &nbsp;·&nbsp; an atlas of visual culture &nbsp;·&nbsp; seven chapters
        </div>
        <div className="rg-cap" style={{ transform: `translate3d(-50%, ${PH / 2 + 56}px, ${-RING_FRONT}px)`, ['--c' as string]: meta.soft } as CSSProperties}>
          <p key={fp.p.id}>{fp.p.summary}</p>
          <span>
            <b>{String(fp.works).padStart(3, '0')}</b> works &nbsp;·&nbsp; <b>{fp.sections}</b> sections &nbsp;·&nbsp; click to enter
          </span>
        </div>
      </div>

      <div className="rg" ref={group}>
        {DATA.map((d, i) => {
          const m = PILLAR_META[d.p.id];
          return (
            <div
              key={d.p.id}
              ref={(el) => void (panels.current[i] = el)}
              className={`rg-panel${i === front ? ' front' : ''}`}
              data-ring={i}
              style={{ width: PW, height: PH, transform: `rotateY(${i * STEP}deg) translateZ(${RING_R}px) translate(-50%, -50%)`, ['--c' as string]: m.soft } as CSSProperties}
            >
              <div className="rg-cover">
                <Visual id={d.pick[0]} w={PW} h={PH * 0.62} />
              </div>
              <div className="rg-strip">
                {d.pick.slice(1).map((id) => (
                  <div key={id}><Visual id={id} w={(PW - 2 * 30 - 2 * 10) / 3} h={96} /></div>
                ))}
              </div>
              <div className="rg-text">
                <b>{m.numeral}</b>
                <h2>{d.p.name}</h2>
                <small>{d.works} works</small>
              </div>
              <i className="g-fog" />
            </div>
          );
        })}
      </div>
    </>
  );
}
