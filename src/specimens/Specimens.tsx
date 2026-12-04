import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { get } from '../data/graph';
import type { TaxNode } from '../data/types';
import {
  bayer, dither, fbm, halftone, lum, paintIndexed, paintRamp, perlin, rgb, rng, sceneBuffer, warp, type Algo, type RGB,
} from './raster';

export const SP_W = 480;
export const SP_H = 300;

/* ───────────────────────── raster helper with cache */
const cache = new Map<string, HTMLCanvasElement>();
function Raster({ k, w, h, paint, style, smooth }: { k: string; w: number; h: number; paint: (c: CanvasRenderingContext2D, w: number, h: number) => void; style?: CSSProperties; smooth?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let c = cache.get(k);
    if (!c) {
      c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      paint(c.getContext('2d')!, w, h);
      cache.set(k, c);
    }
    ref.current!.getContext('2d')!.drawImage(c, 0, 0);
  }, [k]);
  return <canvas ref={ref} width={w} height={h} className={smooth ? 'sp-raster smooth' : 'sp-raster'} style={style} />;
}

const Tag = ({ children }: { children: ReactNode }) => <div className="sp-tag">{children}</div>;

/* ───────────────────────── dithering */
const PAL: Record<string, RGB[]> = {
  bw: [rgb('#0a0a0a'), rgb('#f2efe6')],
  mac: [rgb('#000000'), rgb('#ffffff')],
  gb: [rgb('#0f380f'), rgb('#306230'), rgb('#8bac0f'), rgb('#9bbc0f')],
  cga: [rgb('#000000'), rgb('#ff55ff'), rgb('#55ffff'), rgb('#ffffff')],
  ink: [rgb('#141414'), rgb('#e9e4d8')],
};
function Dither({ algo, pal = 'bw', label, res = 2, matrix }: { algo: Algo; pal?: string; label: string; res?: number; matrix?: number }) {
  const w = Math.round(SP_W / res), h = Math.round(SP_H / res);
  return (
    <div className="sp sp-dither">
      <Raster
        k={`d-${algo}-${pal}-${res}`}
        w={w}
        h={h}
        paint={(c) => paintIndexed(c, dither(sceneBuffer(w, h), w, h, algo, PAL[pal].length), w, h, PAL[pal])}
      />
      {matrix && (
        <div className="sp-matrix" style={{ gridTemplateColumns: `repeat(${matrix}, 1fr)` }}>
          {bayer(matrix).flat().map((v, i) => (
            <span key={i}>{Math.round(v * matrix * matrix - 0.5)}</span>
          ))}
        </div>
      )}
      <Tag>{label}</Tag>
    </div>
  );
}

/* ───────────────────────── print */
const Halftone = ({ cell = 9, angle = Math.PI / 4, label = 'AM · 45°' }: { cell?: number; angle?: number; label?: string }) => (
  <div className="sp" style={{ background: '#f1ebdd' }}>
    <Raster k={`ht-${cell}-${angle}`} w={SP_W} h={SP_H} smooth paint={(c, w, h) => halftone(c, w, h, { cell, angle, ink: '#151515' })} />
    <Tag>{label}</Tag>
  </div>
);
const Riso = ({ shift = 4 }: { shift?: number }) => (
  <div className="sp" style={{ background: '#f7f3ea' }}>
    <Raster
      k={`riso-${shift}`}
      w={SP_W}
      h={SP_H}
      smooth
      paint={(c, w, h) => {
        c.fillStyle = '#f7f3ea';
        c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = 'multiply';
        const a = w / h;
        halftone(c, w, h, { cell: 7, angle: 0.26, ink: '#ff48b0', field: (u, v) => 0.25 + 0.75 * lum(u, v, a), gain: 1.2 });
        halftone(c, w, h, { cell: 7, angle: 1.31, ink: '#0078bf', ox: shift, oy: shift * 0.6, field: (u, v) => Math.min(1, 0.15 + lum(u, v, a) * 1.1 + (v < 0.74 ? 0.35 : 0)), gain: 1.4 });
        c.globalCompositeOperation = 'source-over';
        const r = rng(7);
        for (let i = 0; i < 2600; i++) {
          c.fillStyle = `rgba(30,20,40,${r() * 0.12})`;
          c.fillRect(r() * w, r() * h, 1, 1);
        }
        c.globalCompositeOperation = 'multiply';
        c.font = '900 54px "Archivo Black", sans-serif';
        c.fillStyle = '#ff48b0';
        c.fillText('RISO', 26, 74);
        c.fillStyle = '#0078bf';
        c.fillText('RISO', 26 + shift, 74 + shift * 0.6);
      }}
    />
    <Tag>2 spot inks · misregistered</Tag>
  </div>
);
const Ramp = ({ stops, label, k }: { stops: string[]; label: string; k: string }) => (
  <div className="sp">
    <Raster k={`ramp-${k}`} w={240} h={150} smooth paint={(c, w, h) => paintRamp(c, sceneBuffer(w, h), w, h, stops.map(rgb))} />
    <Tag>{label}</Tag>
  </div>
);

/* ───────────────────────── generative */
const NoiseSp = ({ mode, label }: { mode: 'perlin' | 'fbm' | 'warp' | 'contour'; label: string }) => (
  <div className="sp">
    <Raster
      k={`noise-${mode}`}
      w={160}
      h={100}
      smooth
      paint={(c, w, h) => {
        const buf = new Float32Array(w * h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const u = x / 40, v = y / 40;
            let val = mode === 'perlin' ? perlin(u * 1.5, v * 1.5) : mode === 'fbm' ? fbm(u, v) : warp(u * 0.6, v * 0.6);
            if (mode === 'contour') val = Math.abs(((fbm(u, v) * 14) % 1) - 0.5) < 0.08 ? 1 : 0.1;
            buf[y * w + x] = val;
          }
        const stops = mode === 'warp' ? ['#0b0b1a', '#3a1c71', '#d76d77', '#ffaf7b', '#fff5e1'] : mode === 'fbm' ? ['#04151f', '#183a37', '#5b8e7d', '#efd6ac', '#ffffff'] : ['#0a0a0a', '#f4efe6'];
        paintRamp(c, buf, w, h, stops.map(rgb));
      }}
    />
    <Tag>{label}</Tag>
  </div>
);
const Voronoi = () => (
  <div className="sp">
    <Raster
      k="voronoi"
      w={240}
      h={150}
      paint={(c, w, h) => {
        const r = rng(42);
        const pts = Array.from({ length: 28 }, () => [r() * w, r() * h]);
        const cols = ['#c6ff3d', '#1c1c22', '#2a2a33', '#f4efe6', '#3d3d48'].map(rgb);
        const img = c.createImageData(w, h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            let d1 = 1e9, d2 = 1e9, k = 0;
            pts.forEach(([px, py], i) => {
              const d = Math.hypot(px - x, py - y);
              if (d < d1) { d2 = d1; d1 = d; k = i; } else if (d < d2) d2 = d;
            });
            const edge = d2 - d1 < 1.6;
            const col = edge ? [10, 10, 12] : cols[k % cols.length];
            const sh = edge ? 1 : 0.75 + 0.25 * Math.min(1, d1 / 40);
            const i = (y * w + x) * 4;
            img.data[i] = col[0] * sh; img.data[i + 1] = col[1] * sh; img.data[i + 2] = col[2] * sh; img.data[i + 3] = 255;
          }
        c.putImageData(img, 0, 0);
      }}
    />
    <Tag>F2 − F1 cell edges</Tag>
  </div>
);
const Flow = () => (
  <div className="sp" style={{ background: '#0b0b10' }}>
    <Raster
      k="flow"
      w={SP_W}
      h={SP_H}
      smooth
      paint={(c, w, h) => {
        c.fillStyle = '#0b0b10';
        c.fillRect(0, 0, w, h);
        const r = rng(3);
        c.lineWidth = 0.8;
        for (let i = 0; i < 900; i++) {
          let x = r() * w, y = r() * h;
          c.strokeStyle = r() < 0.12 ? 'rgba(198,255,61,.55)' : 'rgba(244,239,230,.16)';
          c.beginPath();
          c.moveTo(x, y);
          for (let s = 0; s < 40; s++) {
            const a = fbm(x / 180, y / 180, 3) * Math.PI * 4;
            x += Math.cos(a) * 3;
            y += Math.sin(a) * 3;
            c.lineTo(x, y);
          }
          c.stroke();
        }
      }}
    />
    <Tag>particles · fbm angle field</Tag>
  </div>
);
const PixelSort = () => (
  <div className="sp">
    <Raster
      k="psort"
      w={240}
      h={150}
      smooth
      paint={(c, w, h) => {
        const src = sceneBuffer(w, h);
        for (let y = 0; y < h; y++) {
          let x = 0;
          while (x < w) {
            if (src[y * w + x] < 0.45) { x++; continue; }
            let e = x;
            while (e < w && src[y * w + e] >= 0.45) e++;
            const seg = Array.from(src.subarray(y * w + x, y * w + e)).sort((a, b) => a - b);
            seg.forEach((v, i) => (src[y * w + x + i] = v));
            x = e;
          }
        }
        paintRamp(c, src, w, h, ['#120018', '#5a189a', '#ff006e', '#ffbe0b', '#fffbe6'].map(rgb));
      }}
    />
    <Tag>rows sorted above threshold</Tag>
  </div>
);
const Ascii = () => {
  const cols = 64, rows = 24;
  const ramp = ' .`:-=+*cox#%@';
  let s = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) s += ramp[Math.min(ramp.length - 1, Math.floor(lum((x + 0.5) / cols, (y + 0.5) / rows, 1.6) * ramp.length))];
    s += '\n';
  }
  return (
    <div className="sp sp-ascii">
      <pre>{s}</pre>
    </div>
  );
};
function ReactionDiffusion() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const w = 120, h = 75;
    let A = new Float32Array(w * h).fill(1), B = new Float32Array(w * h);
    let A2 = new Float32Array(w * h), B2 = new Float32Array(w * h);
    const r = rng(9);
    for (let k = 0; k < 9; k++) {
      const cx = Math.floor(r() * (w - 10)) + 5, cy = Math.floor(r() * (h - 10)) + 5;
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) B[(cy + y) * w + cx + x] = 1;
    }
    const ctx = ref.current!.getContext('2d')!;
    const img = ctx.createImageData(w, h);
    const f = 0.0545, kk = 0.062;
    let raf = 0;
    const lap = (G: Float32Array, x: number, y: number) => {
      const xm = (x - 1 + w) % w, xp = (x + 1) % w, ym = (y - 1 + h) % h, yp = (y + 1) % h;
      return -G[y * w + x] + 0.2 * (G[y * w + xm] + G[y * w + xp] + G[ym * w + x] + G[yp * w + x]) + 0.05 * (G[ym * w + xm] + G[ym * w + xp] + G[yp * w + xm] + G[yp * w + xp]);
    };
    const tick = () => {
      for (let s = 0; s < 14; s++) {
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const i = y * w + x, a = A[i], b = B[i], abb = a * b * b;
            A2[i] = a + (1.0 * lap(A, x, y) - abb + f * (1 - a));
            B2[i] = b + (0.5 * lap(B, x, y) + abb - (kk + f) * b);
          }
        [A, A2] = [A2, A];
        [B, B2] = [B2, B];
      }
      for (let i = 0; i < w * h; i++) {
        const v = Math.max(0, Math.min(1, (A[i] - B[i]) * 1.4 - 0.2));
        img.data[i * 4] = 12 + v * 186;
        img.data[i * 4 + 1] = 12 + v * 243;
        img.data[i * 4 + 2] = 18 + v * 43;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="sp">
      <canvas ref={ref} width={120} height={75} className="sp-raster smooth" />
      <Tag>Gray–Scott · live</Tag>
    </div>
  );
}

/* ───────────────────────── pixel art */
const SPRITE = [
  '................',
  '.......gg.......',
  '......gGGg......',
  '......gGGg..gg..',
  '..gg..gGGg.gGGg.',
  '.gGGg.gGGg.gGGg.',
  '.gGGg.gGGggGGg..',
  '..gGGggGGGGGg...',
  '...gGGGGGgg.....',
  '....ggGGGg......',
  '......gGGg......',
  '....oooooooo....',
  '....OOOOOOOO....',
  '.....oOOOOo.....',
  '.....oOOOOo.....',
  '......oooo......',
];
const PixelArt = () => (
  <div className="sp">
    <Raster
      k="pixel"
      w={80}
      h={50}
      paint={(c, w, h) => {
        c.fillStyle = '#1a1c2c';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#29366f';
        c.fillRect(0, 26, w, 14);
        const r = rng(5);
        c.fillStyle = '#f4f4f4';
        for (let i = 0; i < 22; i++) c.fillRect(Math.floor(r() * w), Math.floor(r() * 26), 1, 1);
        c.fillStyle = '#ffcd75';
        for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 17) c.fillRect(64 + x, 10 + y, 1, 1);
        c.fillStyle = '#1a1c2c';
        for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if ((x - 2) * (x - 2) + (y + 1) * (y + 1) <= 12) c.fillRect(64 + x, 10 + y, 1, 1);
        c.fillStyle = '#5d275d';
        c.fillRect(0, 40, w, 10);
        c.fillStyle = '#b13e53';
        c.fillRect(0, 40, w, 1);
        const col: Record<string, string> = { g: '#257179', G: '#38b764', o: '#5d275d', O: '#ef7d57' };
        SPRITE.forEach((row, y) => row.split('').forEach((ch, x) => { if (col[ch]) { c.fillStyle = col[ch]; c.fillRect(30 + x, 25 + y, 1, 1); } }));
      }}
    />
    <Tag>80 × 50 · 8 colours</Tag>
  </div>
);

/* ───────────────────────── interactive motion */
function Magnetic() {
  const ref = useRef<HTMLDivElement>(null);
  const [o, setO] = useState({ x: 0, y: 0 });
  return (
    <div
      className="sp sp-motion"
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        setO(d < 160 ? { x: dx * 0.35, y: dy * 0.35 } : { x: 0, y: 0 });
      }}
      onPointerLeave={() => setO({ x: 0, y: 0 })}
    >
      <div ref={ref} className="mg-btn" style={{ transform: `translate(${o.x}px, ${o.y}px)` }}>
        <span style={{ transform: `translate(${o.x * 0.4}px, ${o.y * 0.4}px)` }}>Get in touch</span>
      </div>
      <Tag>hover near the button</Tag>
    </div>
  );
}
function Spotlight() {
  const [p, setP] = useState({ x: 240, y: 150 });
  return (
    <div
      className="sp sp-spot"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP({ x: ((e.clientX - r.left) / r.width) * SP_W, y: ((e.clientY - r.top) / r.height) * SP_H });
      }}
    >
      <div className="spot-base">LOOK<br />CLOSER</div>
      <div className="spot-reveal" style={{ clipPath: `circle(70px at ${p.x}px ${p.y}px)` }}>
        HIDDEN<br />LAYER
      </div>
      <Tag>move the pointer</Tag>
    </div>
  );
}
const SplitText = ({ text = 'Taxonomy' }: { text?: string }) => (
  <div className="sp sp-split">
    <div className="split-line">
      {text.split('').map((ch, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.06}s` }}>{ch}</span>
      ))}
    </div>
    <Tag>staggered mask reveal</Tag>
  </div>
);
function Parallax() {
  const [p, setP] = useState({ x: 0, y: 0 });
  return (
    <div
      className="sp sp-parallax"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      onPointerLeave={() => setP({ x: 0, y: 0 })}
    >
      {[0, 1, 2, 3].map((l) => (
        <div key={l} className={`px-layer px-${l}`} style={{ transform: `translate(${p.x * (l + 1) * -18}px, ${p.y * (l + 1) * -10}px)` }} />
      ))}
      <div className="px-title" style={{ transform: `translate(${p.x * 50}px, ${p.y * 26}px)` }}>DEPTH</div>
      <Tag>pointer parallax · 4 layers</Tag>
    </div>
  );
}
function CustomCursor() {
  const [p, setP] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="sp sp-cursor"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP({ x: ((e.clientX - r.left) / r.width) * SP_W, y: ((e.clientY - r.top) / r.height) * SP_H });
      }}
      onPointerLeave={() => setP(null)}
    >
      <div className="cc-grid">{['Work', 'About', 'Index', 'Play'].map((t) => <div key={t}>{t}</div>)}</div>
      <div className="cc-dot" style={{ left: p?.x ?? 360, top: p?.y ?? 200, opacity: p ? 1 : 0.8 }}>View</div>
      <Tag>cursor as label</Tag>
    </div>
  );
}

/* ───────────────────────── type */
function TypeSpecimen({ n }: { n: TaxNode }) {
  const ff = `'${n.face}', serif`;
  const nonLatin = n.sample && /[^\u0000-ɏ]/.test(n.sample);
  return (
    <div className="sp sp-type">
      <div className="ty-top">
        <span>{n.face}</span>
        <span>{n.name}</span>
      </div>
      <div className="ty-aa" style={{ fontFamily: ff, fontSize: nonLatin || (n.sample && n.sample.length > 4) ? 84 : 150 }}>
        {nonLatin || (n.sample && n.sample.length <= 12) ? n.sample : 'Aa'}
      </div>
      {!nonLatin && <div className="ty-line" style={{ fontFamily: ff }}>Sphinx of black quartz, judge my vow</div>}
      {!nonLatin && <div className="ty-glyphs" style={{ fontFamily: ff }}>ABCDEFGHIJKLM abcdefghijklm &amp; 0123456789</div>}
    </div>
  );
}

/* ───────────────────────── CSS-driven specimens */
const longShadow = (len: number, col: string) => Array.from({ length: len }, (_, i) => `${i + 1}px ${i + 1}px 0 ${col}`).join(',');
const ransom = 'NO FUTURE'.split('');
const RANSOM_STYLE: CSSProperties[] = [
  { background: '#f5e663', fontFamily: 'Bodoni Moda', fontWeight: 900 },
  { background: '#111', color: '#fff', fontFamily: 'Archivo Black' },
  { background: '#ff2a6d', fontFamily: 'Courier Prime', fontWeight: 700 },
  { background: '#fff', fontFamily: 'UnifrakturMaguntia' },
  { background: '#9ad1ff', fontFamily: 'Abril Fatface' },
  { background: '#fff', fontFamily: 'Rubik Dirt' },
  { background: '#111', color: '#f5e663', fontFamily: 'Bodoni Moda', fontStyle: 'italic' },
];

const S: Record<string, () => ReactNode> = {
  'swiss-style': () => (
    <div className="sp sp-swiss">
      <div className="sw-grid" />
      <div className="sw-circle" />
      <div className="sw-head">Neue<br />Grafik</div>
      <div className="sw-meta">
        <span>Konzert</span><span>Tonhalle</span><span>20.15 Uhr</span>
      </div>
      <div className="sw-num">58</div>
    </div>
  ),
  bauhaus: () => (
    <div className="sp sp-bauhaus">
      <div className="bh-circle" />
      <div className="bh-tri" />
      <div className="bh-sq" />
      <div className="bh-bar" />
      <div className="bh-text">bauhaus</div>
      <div className="bh-small">ausstellung<br />1923 · weimar</div>
    </div>
  ),
  'de-stijl': () => (
    <div className="sp sp-destijl">
      {['r', 'w', 'w', 'b', 'w', 'y', 'w', 'w', 'k', 'w', 'r', 'w'].map((c, i) => <div key={i} className={`ds-${c} ds-${i}`} />)}
    </div>
  ),
  constructivism: () => (
    <div className="sp sp-constr">
      <div className="cs-band" />
      <div className="cs-circle" />
      <div className="cs-word">ВПЕРЁД</div>
      <div className="cs-sub">КНИГИ ПО ВСЕМ ОТРАСЛЯМ ЗНАНИЯ</div>
    </div>
  ),
  'art-deco': () => (
    <div className="sp sp-deco">
      <div className="dc-sun" />
      <div className="dc-frame" />
      <div className="dc-title">MCMXXV</div>
      <div className="dc-sub">EXPOSITION · DES · ARTS</div>
    </div>
  ),
  memphis: () => (
    <div className="sp sp-memphis">
      <svg viewBox="0 0 480 300" className="mp-svg">
        <path d="M40 220 q20 -40 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#111" strokeWidth="9" strokeLinecap="round" />
        <polygon points="330,40 420,170 250,150" fill="#ff6b9a" />
        <circle cx="120" cy="90" r="52" fill="#00b2ca" />
        <polyline points="260,260 285,225 310,260 335,225 360,260 385,225 410,260" fill="none" stroke="#ffd23f" strokeWidth="12" strokeLinejoin="round" />
        <rect x="360" y="190" width="70" height="70" fill="url(#mpgrid)" stroke="#111" strokeWidth="3" />
        <defs>
          <pattern id="mpgrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="#111" strokeWidth="2" />
          </pattern>
        </defs>
      </svg>
      <div className="mp-text">Memphis</div>
    </div>
  ),
  'op-art': () => (
    <div className="sp sp-op">
      <div className="op-a" />
      <div className="op-b" />
    </div>
  ),
  'pop-art': () => (
    <div className="sp sp-pop">
      <div className="pop-burst"><span>POP!</span></div>
      <div className="pop-cap">SUDDENLY, EVERYTHING WAS IN COLOUR…</div>
    </div>
  ),
  psychedelic: () => (
    <div className="sp sp-psych">
      <svg viewBox="0 0 480 300">
        <defs>
          <path id="arc" d="M60 210 Q240 20 420 210" />
        </defs>
        <text fontFamily="Shrikhand" fontSize="62" fill="#ffbe0b" stroke="#8338ec" strokeWidth="3">
          <textPath href="#arc" startOffset="50%" textAnchor="middle">Turn On</textPath>
        </text>
      </svg>
      <div className="ps-sub">FILLMORE · SAT · 9PM</div>
    </div>
  ),
  'punk-diy': () => (
    <div className="sp sp-punk">
      <div className="pk-word">
        {ransom.map((ch, i) => (
          <span key={i} style={{ ...RANSOM_STYLE[i % RANSOM_STYLE.length], transform: `rotate(${((i * 37) % 13) - 6}deg)` }}>{ch}</span>
        ))}
      </div>
      <div className="pk-tape" />
      <div className="pk-note">gig @ the basement — bring a friend</div>
    </div>
  ),
  'terminal-crt': () => (
    <div className="sp sp-crt">
      <pre>{`YUGEN BIOS v1.0  (C) 1983\nMEMORY TEST ... 640K OK\n\nA:\\> dir /taxonomy\n  HISTORIC   <DIR>\n  DIGITAL    <DIR>\n  TYPE       <DIR>\nA:\\> `}<span className="crt-cursor">█</span></pre>
    </div>
  ),
  'one-bit-gui': () => (
    <div className="sp sp-onebit">
      <div className="ob-bar"><span>File</span><span>Edit</span><span>View</span><span>Special</span></div>
      <div className="ob-win">
        <div className="ob-title"><span>Taxonomy</span></div>
        <div className="ob-body">
          <div className="ob-icon"><i />Eras</div>
          <div className="ob-icon"><i />Type</div>
          <div className="ob-icon"><i />Pixels</div>
        </div>
      </div>
    </div>
  ),
  'chiseled-gui': () => (
    <div className="sp sp-win">
      <div className="w-dlg">
        <div className="w-title"><span>Display Properties</span><b>×</b></div>
        <div className="w-body">
          <div className="w-ico">i</div>
          <div>Apply the new desktop theme?<br /><small>Changes take effect immediately.</small></div>
        </div>
        <div className="w-btns"><button>OK</button><button>Cancel</button></div>
      </div>
      <div className="w-task"><button>Start</button><span>12:00 PM</span></div>
    </div>
  ),
  'web-1': () => (
    <div className="sp sp-web1">
      <div className="w1-title">~*~ Welcome 2 My Homepage ~*~</div>
      <div className="w1-marq"><span>You are visitor #000428 !!! Sign my guestbook !!!</span></div>
      <div className="w1-row"><a>Links</a> | <a>Guestbook</a> | <a>Webring</a> | <a>Email me</a></div>
      <div className="w1-uc">UNDER CONSTRUCTION</div>
      <hr className="w1-hr" />
      <div className="w1-counter">000428</div>
    </div>
  ),
  'y2k-futurism': () => (
    <div className="sp sp-y2k">
      <div className="y2-blob" />
      <div className="y2-chrome">Y2K</div>
      <div className="y2-pill">ENTER &gt;&gt;</div>
    </div>
  ),
  'glossy-web-two': () => (
    <div className="sp sp-gloss">
      <div className="gl-badge"><span>BETA!</span></div>
      <div className="gl-logo">flickrr<span>ish</span></div>
      <div className="gl-btn">Sign up free</div>
      <div className="gl-btn reflect">Sign up free</div>
    </div>
  ),
  skeuomorphism: () => (
    <div className="sp sp-skeuo">
      <div className="sk-leather"><span>Notes</span></div>
      <div className="sk-paper">
        <div>Buy linen</div>
        <div>Stitch header</div>
        <div>Emboss title</div>
      </div>
      <div className="sk-switch"><i /></div>
    </div>
  ),
  'frutiger-aero': () => (
    <div className="sp sp-aero">
      <div className="ae-grass" />
      {[[60, 60, 34], [130, 140, 18], [400, 70, 26], [330, 180, 14], [200, 50, 12]].map(([x, y, r], i) => (
        <i key={i} className="ae-bub" style={{ left: x, top: y, width: r * 2, height: r * 2 }} />
      ))}
      <div className="ae-orb" />
      <div className="ae-btn">Connect</div>
    </div>
  ),
  metro: () => (
    <div className="sp sp-metro">
      <div className="mt-h">start</div>
      <div className="mt-tiles">
        <div style={{ background: '#00a4ef' }}>Mail<b>12</b></div>
        <div style={{ background: '#7fba00' }}>Store</div>
        <div className="wide" style={{ background: '#f25022' }}>People</div>
        <div style={{ background: '#ffb900' }}>Photos</div>
        <div style={{ background: '#6b2fba' }}>Music</div>
      </div>
    </div>
  ),
  'flat-design': () => (
    <div className="sp sp-flat">
      {['#1abc9c', '#3498db', '#e74c3c', '#f1c40f'].map((c, i) => (
        <div key={i} className="fl-ic" style={{ background: c }}>
          {['✓', '✉', '♥', '★'][i]}
        </div>
      ))}
    </div>
  ),
  'long-shadow': () => (
    <div className="sp sp-long">
      <div className="ls-circle">
        <span style={{ textShadow: longShadow(140, '#c0392b') }}>A</span>
      </div>
    </div>
  ),
  'material-design': () => (
    <div className="sp sp-material">
      <div className="md-bar"><span>☰</span>Library</div>
      <div className="md-card">
        <div className="md-media" />
        <div className="md-t">Elevation 2</div>
        <div className="md-s">Paper & ink · 8dp grid</div>
      </div>
      <div className="md-fab">+</div>
    </div>
  ),
  neumorphism: () => (
    <div className="sp sp-neu">
      <div className="nu-dial"><div /></div>
      <div className="nu-col">
        <div className="nu-btn">Play</div>
        <div className="nu-btn pressed">Pause</div>
      </div>
    </div>
  ),
  glassmorphism: () => (
    <div className="sp sp-glass">
      <i className="gb gb1" /><i className="gb gb2" /><i className="gb gb3" />
      <div className="gl-card">
        <div className="gl-chip" />
        <div className="gl-num">4291 ·· 0420</div>
        <div className="gl-name">YUGEN CARD</div>
      </div>
    </div>
  ),
  'liquid-glass': () => (
    <div className="sp sp-liquid">
      <div className="lq-bg" />
      <div className="lq-bar">
        <span>◀</span><span className="on">Atlas</span><span>Index</span><span>⌕</span>
      </div>
      <div className="lq-drop" />
    </div>
  ),
  claymorphism: () => (
    <div className="sp sp-clay">
      <div className="cl-card a">🍑</div>
      <div className="cl-card b">☁️</div>
      <div className="cl-btn">Squish me</div>
    </div>
  ),
  'aurora-gradients': () => (
    <div className="sp sp-aurora">
      <i /><i /><i />
      <div className="au-t">Ship faster.</div>
    </div>
  ),
  'web-brutalism': () => (
    <div className="sp sp-brut">
      <h1>INDEX OF /DESIGN</h1>
      <table>
        <tbody>
          <tr><td>[DIR]</td><td><a>historical/</a></td><td>1850</td></tr>
          <tr><td>[DIR]</td><td><a>digital/</a></td><td>1973</td></tr>
          <tr><td>[TXT]</td><td><a>manifesto.txt</a></td><td>4K</td></tr>
        </tbody>
      </table>
      <mark>NO CSS WAS HARMED</mark>
    </div>
  ),
  'neo-brutalism': () => (
    <div className="sp sp-neob">
      <div className="nb-card">
        <div className="nb-tag">NEW</div>
        <div className="nb-h">Bold by default.</div>
        <div className="nb-row">
          <button className="nb-btn">Get started</button>
          <button className="nb-btn alt">Docs</button>
        </div>
      </div>
      <div className="nb-star">★</div>
    </div>
  ),
  'acid-graphics': () => (
    <div className="sp sp-acid">
      <svg viewBox="0 0 480 300" className="ac-spike">
        <polygon points="240,10 262,120 380,40 290,140 470,150 290,162 380,262 262,182 240,290 218,182 100,262 190,162 10,150 190,140 100,40 218,120" fill="none" stroke="#c6ff00" strokeWidth="2" />
      </svg>
      <div className="ac-t">ACID</div>
      <div className="ac-s">RAVE // 04:00 // WAREHOUSE 9</div>
    </div>
  ),
  vaporwave: () => (
    <div className="sp sp-vapor">
      <div className="vp-sun" />
      <div className="vp-grid" />
      <div className="vp-t">ＡＥＳＴＨＥＴＩＣ</div>
      <div className="vp-jp">リサフランク420</div>
    </div>
  ),
  synthwave: () => (
    <div className="sp sp-synth">
      <div className="sy-sun" />
      <div className="sy-grid" />
      <div className="sy-t">NIGHTDRIVE</div>
    </div>
  ),
  cyberpunk: () => (
    <div className="sp sp-cyber">
      <div className="cy-panel">
        <div className="cy-k">ネオ東京</div>
        <div className="cy-t" data-t="SYSTEM BREACH">SYSTEM BREACH</div>
        <div className="cy-bar"><i /></div>
      </div>
    </div>
  ),
  'glitch-art': () => (
    <div className="sp sp-glitch">
      <div className="gt-t" data-t="SIGNAL">SIGNAL</div>
      <div className="gt-band" />
    </div>
  ),
  'rgb-split': () => (
    <div className="sp sp-rgb">
      <div className="rgb-t">SPLIT</div>
    </div>
  ),
  holographic: () => (
    <div className="sp sp-holo">
      <div className="ho-card"><span>HOLO</span></div>
    </div>
  ),
  'chrome-metal': () => (
    <div className="sp sp-chrome">
      <div className="ch-t">Chrome</div>
    </div>
  ),
  'bevel-emboss': () => (
    <div className="sp sp-emboss">
      <div className="em-t">Embossed</div>
      <div className="em-d">Debossed</div>
    </div>
  ),
  glow: () => (
    <div className="sp sp-neon">
      <div className="ne-t">open late</div>
      <div className="ne-s">COCKTAILS</div>
    </div>
  ),
  'film-grain': () => (
    <div className="sp sp-grain">
      <div className="gr-scene" />
      <svg className="gr-noise" viewBox="0 0 480 300">
        <filter id="grainf">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3">
            <animate attributeName="seed" values="1;8;3;6;2" dur="0.5s" repeatCount="indefinite" />
          </feTurbulence>
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="480" height="300" filter="url(#grainf)" />
      </svg>
      <Tag>feTurbulence · animated</Tag>
    </div>
  ),
  'ben-day-dots': () => (
    <div className="sp sp-benday">
      <div className="bd-face" />
      <div className="bd-bubble">I can't believe it's dots!</div>
    </div>
  ),
  'modular-grid': () => (
    <div className="sp sp-modgrid">
      {Array.from({ length: 24 }, (_, i) => <i key={i} />)}
      <div className="mg-a">Modules</div>
      <div className="mg-b" />
      <div className="mg-c">6 × 4 · 12pt gutter</div>
    </div>
  ),
  'bento-grid': () => (
    <div className="sp sp-bento">
      <div className="bn-a">Fast<br /><b>10×</b></div>
      <div className="bn-b">⌘K</div>
      <div className="bn-c">Sync</div>
      <div className="bn-d"><i /><i /><i /><i /></div>
      <div className="bn-e">Private by design</div>
    </div>
  ),
  'golden-ratio': () => (
    <div className="sp sp-golden">
      <svg viewBox="0 0 485 300">
        {(() => {
          const out: ReactNode[] = [];
          let x = 0, y = 0, w = 485, h = 300;
          let d = '';
          for (let i = 0; i < 9; i++) {
            const s = i % 2 === 0 ? h : w;
            const dir = i % 4;
            let sx = x, sy = y;
            if (dir === 0) { sx = x; sy = y; x += s; w -= s; d += `${i === 0 ? `M${sx} ${sy + s}` : ''} A${s} ${s} 0 0 1 ${sx + s} ${sy}`; }
            else if (dir === 1) { sx = x + w - s; sy = y; y += s; h -= s; d += ` A${s} ${s} 0 0 1 ${sx + s} ${sy + s}`; }
            else if (dir === 2) { sx = x + w - s; sy = y + h - s; w -= s; d += ` A${s} ${s} 0 0 1 ${sx} ${sy + s}`; }
            else { sx = x; sy = y + h - s; h -= s; d += ` A${s} ${s} 0 0 1 ${sx} ${sy}`; }
            out.push(<rect key={i} x={sx} y={sy} width={s} height={s} fill="none" stroke="#3de0ff" strokeOpacity={0.35} />);
          }
          out.push(<path key="p" d={d} fill="none" stroke="#f4efe6" strokeWidth={2} />);
          return out;
        })()}
      </svg>
      <Tag>1 : 1.618</Tag>
    </div>
  ),
  'baseline-grid': () => (
    <div className="sp sp-baseline">
      <h3>Rhythm</h3>
      <p>Every line of text sits on a shared 18px baseline, so columns align across the spread and the page reads with an even vertical cadence.</p>
    </div>
  ),
  masonry: () => (
    <div className="sp sp-masonry">
      {[90, 140, 70, 120, 100, 60, 130, 80, 110, 90, 70, 120].map((h, i) => <i key={i} style={{ height: h, background: `hsl(${190 + i * 9} 70% ${22 + (i % 4) * 8}%)` }} />)}
    </div>
  ),
  'broken-grid': () => (
    <div className="sp sp-broken">
      <div className="bg-img a" />
      <div className="bg-img b" />
      <div className="bg-t">Off the<br />grid</div>
    </div>
  ),
  'kinetic-type': () => (
    <div className="sp sp-kinetic">
      {['MOVE', 'SHIFT', 'TURN'].map((w, i) => <div key={w} style={{ animationDelay: `${i * 0.4}s` }}>{w}</div>)}
    </div>
  ),
  'dark-ui': () => (
    <div className="sp sp-dark">
      <div className="dk-side">{['Overview', 'Deploys', 'Logs', 'Settings'].map((t, i) => <div key={t} className={i === 1 ? 'on' : ''}>{t}</div>)}</div>
      <div className="dk-main">
        <div className="dk-h">Deploys <span>● Live</span></div>
        {[92, 64, 78].map((w, i) => <div key={i} className="dk-row"><i style={{ width: `${w}%` }} /></div>)}
      </div>
    </div>
  ),
  'vhs-tracking': () => (
    <div className="sp sp-vhs">
      <div className="vh-t">PLAY ▶</div>
      <div className="vh-time">SP 0:42:17</div>
      <div className="vh-band" />
    </div>
  ),
};

/* aliases and variants */
const A = (id: string) => S[id];
Object.assign(S, {
  'basel-school': A('swiss-style'),
  'zurich-school': A('swiss-style'),
  'swiss-revival-web': A('swiss-style'),
  'new-typography': A('bauhaus'),
  agitprop: A('constructivism'),
  'streamline-moderne': A('art-deco'),
  'deco-travel-posters': A('art-deco'),
  'zine-xerox': A('punk-diy'),
  'ransom-note': A('punk-diy'),
  'phosphor-green': A('terminal-crt'),
  'amber-mono': () => <div className="sp-amber">{S['terminal-crt']()}</div>,
  'crt-emulation': A('terminal-crt'),
  scanlines: A('terminal-crt'),
  'dev-aesthetic': A('terminal-crt'),
  geocities: A('web-1'),
  'marquee-blink': A('web-1'),
  webcore: A('web-1'),
  blobjects: A('y2k-futurism'),
  'translucent-plastic': A('y2k-futurism'),
  y3k: A('y2k-futurism'),
  'linen-leather': A('skeuomorphism'),
  'aero-glass': A('glassmorphism'),
  'frosted-glass': A('glassmorphism'),
  'spatial-ui': A('liquid-glass'),
  'flat-two': A('flat-design'),
  'material-you': A('material-design'),
  'clay-soft-3d': A('claymorphism'),
  'mesh-gradient': A('aurora-gradients'),
  'shader-heroes': () => <NoiseSp mode="warp" label="domain-warped fbm" />,
  outrun: A('synthwave'),
  mallsoft: A('vaporwave'),
  'chromatic-aberration': A('rgb-split'),
  datamosh: A('glitch-art'),
  cybercore: A('cyberpunk'),
  'atomic-age': A('memphis'),
  halftone: () => <Halftone />,
  'am-halftone': () => <Halftone cell={7} angle={(15 * Math.PI) / 180} label="AM · 15° screen" />,
  'fm-stochastic': () => <Dither algo="fs" pal="ink" res={1} label="FM · stochastic" />,
  risograph: () => <Riso />,
  misregistration: () => <Riso shift={9} />,
  'spot-overprint': () => <Riso shift={2} />,
  'screen-print': () => <Ramp k="screen" stops={['#111111', '#111111', '#e4002b', '#e4002b', '#ffde00', '#ffde00', '#f5f1e6']} label="posterised · 3 screens" />,
  duotone: () => <Ramp k="duo" stops={['#1d1a4f', '#ff5e7e']} label="2 inks" />,
  cyanotype: () => <Ramp k="cyan" stops={['#0b2a5b', '#2f6db3', '#e9eef6']} label="Prussian blue" />,
  'gradient-map': () => <Ramp k="gmap" stops={['#0b0b1a', '#3a1c71', '#d76d77', '#ffaf7b', '#fff5e1']} label="luminance → 5-stop ramp" />,
  photocopy: () => <Dither algo="threshold" pal="ink" res={1} label="xerox · threshold" />,
  'threshold-1bit': () => <Dither algo="threshold" label="threshold @ 50%" />,
  'ordered-dither': () => <Dither algo="bayer4" label="ordered · 4×4" />,
  'bayer-matrix': () => <Dither algo="bayer8" label="Bayer 8×8" matrix={4} />,
  'error-diffusion': () => <Dither algo="fs" label="error diffusion" />,
  'floyd-steinberg': () => <Dither algo="fs" label="Floyd–Steinberg · 7 3 5 1 / 16" />,
  atkinson: () => <Dither algo="atkinson" pal="mac" label="Atkinson · 6/8 diffused" />,
  jjn: () => <Dither algo="jjn" label="Jarvis–Judice–Ninke · /48" />,
  stucki: () => <Dither algo="stucki" label="Stucki · /42" />,
  sierra: () => <Dither algo="sierra" label="Sierra · /32" />,
  dithering: () => <Dither algo="atkinson" label="Atkinson" />,
  'palette-constrained': () => <Dither algo="fs" pal="gb" label="4-shade palette" />,
  gameboy: () => <Dither algo="bayer4" pal="gb" res={3} label="4 greens · ordered" />,
  'cga-ega': () => <Dither algo="bayer4" pal="cga" res={3} label="CGA palette 1" />,
  'fantasy-console': () => <PixelArt />,
  'eight-bit': () => <Dither algo="bayer4" pal="cga" res={3} label="CGA palette 1" />,
  'pixel-art': () => <PixelArt />,
  'isometric-pixel': () => <PixelArt />,
  'ascii-render': () => <Ascii />,
  'noise-fields': () => <NoiseSp mode="fbm" label="fbm · 5 octaves" />,
  perlin: () => <NoiseSp mode="perlin" label="gradient noise" />,
  simplex: () => <NoiseSp mode="contour" label="iso-contours" />,
  fbm: () => <NoiseSp mode="fbm" label="fbm · 5 octaves" />,
  'domain-warp': () => <NoiseSp mode="warp" label="f(p + 4·f(p + 4·f(p)))" />,
  voronoi: () => <Voronoi />,
  'flow-fields': () => <Flow />,
  'pixel-sort': () => <PixelSort />,
  'reaction-diffusion': () => <ReactionDiffusion />,
  'magnetic-buttons': () => <Magnetic />,
  'spotlight-reveal': () => <Spotlight />,
  'text-split': () => <SplitText />,
  'page-transitions': () => <SplitText text="Transition" />,
  preloaders: () => <SplitText text="Loading 100" />,
  parallax: () => <Parallax />,
  'custom-cursor': () => <CustomCursor />,
  'cursor-trails': () => <CustomCursor />,
  'hover-states': () => <Magnetic />,
  'column-grid': A('modular-grid'),
  'grid-systems': A('modular-grid'),
  'deconstructed-layout': A('broken-grid'),
  'expressive-type': A('kinetic-type'),
  'hero-type': A('kinetic-type'),
});

/** Identity of the demo a node renders (aliases share one). */
export function specimenSig(id: string): unknown {
  return S[id] ?? get(id)?.face ?? null;
}

/** True when a node's demo is its own, not inherited from its parent's alias. */
export function hasOwnSpecimen(id: string) {
  const sig = specimenSig(id);
  if (!sig) return false;
  const p = get(id)?.parent;
  return !p || specimenSig(p) !== sig;
}

export function hasSpecimen(id: string) {
  return !!S[id] || !!get(id)?.face;
}

/** Renders a node's specimen (native 480×300). With `height`, it cover-fits the box. */
export function Specimen({ id, width, height }: { id: string; width: number; height?: number }) {
  const n = get(id);
  if (!n) return null;
  const render = S[id];
  const body = render ? render() : n.face ? <TypeSpecimen n={n} /> : null;
  if (!body) return null;
  const H = height ?? (width * SP_H) / SP_W;
  const k = Math.max(width / SP_W, H / SP_H);
  const ox = (width - SP_W * k) / 2, oy = (H - SP_H * k) / 2;
  return (
    <div className="sp-fit" style={{ width, height: H }}>
      <div style={{ width: SP_W, height: SP_H, transform: `translate(${ox}px, ${oy}px) scale(${k})`, transformOrigin: '0 0' }}>{body}</div>
    </div>
  );
}
