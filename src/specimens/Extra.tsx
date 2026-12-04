import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { bayer, fbm, rgb, rng, sceneBuffer, dither, paintIndexed, type RGB } from './raster';
import { Raster, Tag, SP_W, SP_H } from './Specimens';
import '../styles/specimens-extra.css';

/** Bespoke specimens for entries that previously borrowed a parent's demo. */

const Sp = ({ bg, cls = '', children, style }: { bg?: string; cls?: string; children: ReactNode; style?: CSSProperties }) => (
  <div className={`sp sx ${cls}`} style={{ background: bg, ...style }}>{children}</div>
);

/* ── pixel painters */
const px = (c: CanvasRenderingContext2D, col: string, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};

function Pointer({ children, cls, onMove }: { children: ReactNode; cls: string; onMove: (x: number, y: number) => void }) {
  return (
    <div
      className={`sp sx ${cls}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onMove(((e.clientX - r.left) / r.width) * SP_W, ((e.clientY - r.top) / r.height) * SP_H);
      }}
    >
      {children}
    </div>
  );
}

function Trails() {
  const [pts, setPts] = useState<{ x: number; y: number; t: number }[]>([]);
  const live = useRef(false);
  useEffect(() => {
    let raf = 0, t0 = performance.now();
    const tick = (t: number) => {
      if (!live.current) {
        const a = (t - t0) / 900;
        const p = { x: 240 + Math.sin(a) * 170, y: 150 + Math.sin(a * 2) * 80, t };
        setPts((q) => [...q.slice(-22), p]);
      } else setPts((q) => q.filter((p) => t - p.t < 600));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <Pointer cls="sp-trails" onMove={(x, y) => { live.current = true; setPts((q) => [...q.slice(-22), { x, y, t: performance.now() }]); }}>
      <div className="tr-word">follow</div>
      {pts.map((p, i) => (
        <i key={p.t} style={{ left: p.x, top: p.y, opacity: (i + 1) / pts.length, transform: `translate(-50%,-50%) scale(${0.25 + (i / pts.length) * 0.9})`, background: `hsl(${(p.t / 8) % 360} 80% 62%)` }} />
      ))}
      <Tag>pointer trail · 22 samples</Tag>
    </Pointer>
  );
}

function Preloader() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((v) => (v >= 100 ? 0 : v + 1)), 40);
    return () => clearInterval(id);
  }, []);
  return (
    <Sp cls="sp-pre">
      <div className="pre-name">studio — portfolio 2026</div>
      <div className="pre-n">{String(n).padStart(3, '0')}</div>
      <div className="pre-bar"><i style={{ width: `${n}%` }} /></div>
    </Sp>
  );
}

function Marquee() {
  return (
    <Sp cls="sp-marq">
      <div className="mq-row a"><span>★ HOT LINKS ★ COOL SITES ★ FREE MIDI ★ HOT LINKS ★ COOL SITES ★ FREE MIDI ★</span></div>
      <div className="mq-blink">NEW!</div>
      <div className="mq-row b"><span>&lt;marquee&gt; scrolls &lt;/marquee&gt; &lt;blink&gt; flashes &lt;/blink&gt; &lt;marquee&gt; scrolls &lt;/marquee&gt;</span></div>
      <div className="mq-row c"><span>☆ updated 04/12/98 ☆ best viewed in 800×600 ☆ updated 04/12/98 ☆</span></div>
    </Sp>
  );
}

function Scope() {
  const pts = Array.from({ length: 121 }, (_, i) => {
    const x = i * 4;
    const y = 150 + Math.sin(i * 0.19) * 70 * Math.exp(-i / 160) + Math.sin(i * 0.9) * 6;
    return `${x},${y.toFixed(1)}`;
  }).join(' ');
  return (
    <Sp cls="sp-scope">
      <svg viewBox="0 0 480 300">
        {Array.from({ length: 11 }, (_, i) => <line key={'v' + i} x1={i * 48} y1={0} x2={i * 48} y2={300} />)}
        {Array.from({ length: 7 }, (_, i) => <line key={'h' + i} x1={0} y1={i * 50} x2={480} y2={i * 50} />)}
        <polyline points={pts} className="sc-trace" />
      </svg>
      <div className="sc-read">CH1 2.00V ~ 1.0ms<br />P1 PHOSPHOR</div>
    </Sp>
  );
}

const PICO = ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'];

const ISO_BLOCKS: [number, number, number, string][] = [
  [0, 0, 0, '#e07a5f'], [1, 0, 0, '#e07a5f'], [0, 1, 0, '#e07a5f'], [1, 1, 0, '#e07a5f'], [0, 0, 1, '#f2cc8f'], [1, 0, 1, '#f2cc8f'], [0, 1, 1, '#f2cc8f'],
  [3, 0, 0, '#81b29a'], [3, 1, 0, '#81b29a'], [3, 2, 0, '#81b29a'], [2, 3, 0, '#3d405b'], [3, 3, 0, '#81b29a'],
];

export const EXTRA: Record<string, () => ReactNode> = {
  /* ───────── historical */
  'basel-school': () => (
    <Sp bg="#ecebe6" cls="sp-basel">
      <div className="bs-dots" />
      <div className="bs-b a">B</div>
      <div className="bs-b b">B</div>
      <div className="bs-stack">BA<br />SEL</div>
      <div className="bs-rule" />
      <div className="bs-cap">Kunstgewerbeschule · Typografische Monatsblätter</div>
    </Sp>
  ),
  'zurich-school': () => (
    <Sp bg="#f3f1ec" cls="sp-zurich">
      <div className="zu-grid">
        {Array.from({ length: 30 }, (_, i) => {
          const c = i % 6, r = Math.floor(i / 6);
          return <i key={i} style={{ background: `hsl(${(c * 52 + r * 17) % 360} ${58 + r * 6}% ${46 + ((c + r) % 3) * 8}%)` }} />;
        })}
      </div>
      <div className="zu-t">konkrete<br />kunst</div>
      <div className="zu-m">Zürich · 15 systematische Farbreihen</div>
    </Sp>
  ),
  'new-typography': () => (
    <Sp bg="#efe8d8" cls="sp-newtypo">
      <div className="nt-bar" />
      <div className="nt-red" />
      <div className="nt-t">die neue<br />typographie</div>
      <div className="nt-col">
        <b>elementare</b> gestaltung<br />asymmetrisch · funktional<br />ohne ornament
      </div>
      <div className="nt-n">1928</div>
    </Sp>
  ),
  agitprop: () => (
    <Sp bg="#f0e4cc" cls="sp-agit">
      <div className="ag-circle" />
      <div className="ag-wedge" />
      <div className="ag-shards"><i /><i /><i /></div>
      <div className="ag-t">КЛИНОМ</div>
      <div className="ag-s">КРАСНЫМ · БЕЙ · БЕЛЫХ</div>
    </Sp>
  ),
  'streamline-moderne': () => (
    <Sp bg="#efe5cf" cls="sp-stream">
      <div className="st-lines"><i /><i /><i /></div>
      <div className="st-pill" />
      <div className="st-t">Moderne</div>
      <div className="st-s">AERODYNAMIC · 1934</div>
    </Sp>
  ),
  'deco-travel-posters': () => (
    <Sp cls="sp-travel">
      <div className="tv-sea" />
      <div className="tv-hull" />
      <div className="tv-stacks"><i /><i /><i /></div>
      <div className="tv-t">ATLANTIQUE</div>
      <div className="tv-s">LE HAVRE — NEW YORK · 5 JOURS</div>
    </Sp>
  ),
  'atomic-age': () => (
    <Sp bg="#f4ead6" cls="sp-atomic">
      <svg viewBox="0 0 480 300">
        <g transform="translate(150 150)" fill="none" stroke="#1f6f78" strokeWidth={5}>
          <ellipse rx={110} ry={34} />
          <ellipse rx={110} ry={34} transform="rotate(60)" />
          <ellipse rx={110} ry={34} transform="rotate(-60)" />
          <circle r={16} fill="#e4572e" stroke="none" />
        </g>
        {[[360, 70, 34], [420, 190, 20], [300, 250, 14]].map(([x, y, r], i) => (
          <polygon key={i} fill={i === 1 ? '#e4572e' : '#f3a712'} points={Array.from({ length: 16 }, (_, k) => {
            const a = (k * Math.PI) / 8, rr = k % 2 ? r * 0.35 : r;
            return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
          }).join(' ')} />
        ))}
        <path d="M300 130 q40 -40 80 0 q-40 -15 -80 0z" fill="#1f6f78" />
      </svg>
      <div className="at-t">Tomorrow, today!</div>
    </Sp>
  ),
  'zine-xerox': () => (
    <Sp bg="#efede6" cls="sp-zine">
      <Raster
        k="zine"
        w={240}
        h={150}
        paint={(c, w, h) => {
          const r = rng(31);
          const buf = sceneBuffer(w, h);
          for (let i = 0; i < buf.length; i++) buf[i] = Math.min(1, Math.max(0, (buf[i] - 0.5) * 2.2 + 0.5 + (r() - 0.5) * 0.3));
          paintIndexed(c, dither(buf, w, h, 'threshold'), w, h, [rgb('#111111'), rgb('#efede6')]);
          for (let i = 0; i < 260; i++) px(c, '#111', Math.floor(r() * w), Math.floor(r() * h));
          px(c, '#111', Math.floor(w * 0.82), 0, 1, h);
        }}
      />
      <div className="zn-tape" />
      <div className="zn-t">ISSUE #7<br /><span>cut · paste · copy · staple</span></div>
      <div className="zn-staple a" />
      <div className="zn-staple b" />
    </Sp>
  ),
  'ransom-note': () => (
    <Sp bg="#c9b48f" cls="sp-ransom2">
      <div className="rn2-paper" />
      <div className="rn2-clip" />
      <div className="rn2-l a">P</div>
      <div className="rn2-l b">a</div>
      <div className="rn2-l c">Y</div>
      <div className="rn2-small">or else · no police · midnight</div>
    </Sp>
  ),
  'am-halftone': () => (
    <Sp bg="#fbfaf6" cls="sp-rosette">
      <div className="ro c" />
      <div className="ro m" />
      <div className="ro y" />
      <div className="ro-loupe" />
      <Tag>CMY rosette · 15° 75° 0°</Tag>
    </Sp>
  ),
  'spot-overprint': () => (
    <Sp bg="#f6f1e4" cls="sp-overp">
      <div className="op2 a" />
      <div className="op2 b" />
      <div className="op2 c" />
      <div className="op2-t">overprint</div>
      <Tag>2 spot inks → 3 colours</Tag>
    </Sp>
  ),

  /* ───────── screens */
  'phosphor-green': () => <Scope />,
  'amber-mono': () => (
    <Sp cls="sp-amberx">
      <div className="am-head"><span>A1: @SUM(B2..B9)</span><span>READY</span></div>
      <div className="am-grid">
        {['', 'A', 'B', 'C', 'D', '1', 'Q1', '1,204', '880', '3.2%', '2', 'Q2', '1,377', '912', '4.1%', '3', 'Q3', '1,511', '960', '5.6%', '4', 'TOTAL', '4,092', '2,752', '—'].map((t, i) => (
          <span key={i} className={i < 5 || i % 5 === 0 ? 'h' : i === 6 ? 'cur' : ''}>{t}</span>
        ))}
      </div>
      <div className="am-foot">F1 HELP  /  MENU  ·  CALC</div>
    </Sp>
  ),
  'crt-emulation': () => (
    <Sp bg="#050505" cls="sp-crtx">
      <div className="cx-img" />
      <div className="cx-mask" />
      <div className="cx-glass" />
      <Tag>aperture grille · bloom · curvature</Tag>
    </Sp>
  ),
  scanlines: () => (
    <Sp cls="sp-scan">
      <div className="sl-scene" />
      <div className="sl-t">SCANLINES</div>
      <div className="sl-lines" />
      <div className="sl-roll" />
    </Sp>
  ),
  'dev-aesthetic': () => (
    <Sp bg="#0c0d10" cls="sp-devx">
      <div className="dv-pal">
        <div className="dv-in"><span>›</span> deploy<i /></div>
        {[['Deploy to production', '⌘ D'], ['Deploy preview', '⌘ ⇧ D'], ['Open logs', 'L'], ['Rollback', '⌥ R']].map(([t, k], i) => (
          <div key={t} className={`dv-row${i === 0 ? ' on' : ''}`}><span>{t}</span><kbd>{k}</kbd></div>
        ))}
      </div>
      <div className="dv-status">● main · v2.4.1 · 12ms</div>
    </Sp>
  ),
  geocities: () => (
    <Sp cls="sp-geo">
      <div className="ge-t">Jenny's Cyber Kingdom</div>
      <div className="ge-sub">~ est. 1997 ~ AreA51/Nebula/4210</div>
      <div className="ge-uc"><span>UNDER</span><span>CONSTRUCTION</span></div>
      <div className="ge-badges"><i>NETSCAPE NOW!</i><i className="b">WEBRING ◄ ►</i><i className="c">MIDI ♫</i></div>
      <div className="ge-cnt">visitors: <b>0004271</b></div>
    </Sp>
  ),
  'marquee-blink': () => <Marquee />,
  webcore: () => (
    <Sp cls="sp-webcore">
      <div className="wc-dlg a">
        <div className="wc-tt">Download.exe<b>×</b></div>
        <div className="wc-body">Saving <b>memories.zip</b><div className="wc-bar"><i /></div></div>
      </div>
      <div className="wc-dlg b">
        <div className="wc-tt">Error<b>×</b></div>
        <div className="wc-body"><span className="wc-x">!</span>Nostalgia overflow.</div>
      </div>
      <div className="wc-cur" />
    </Sp>
  ),
  blobjects: () => (
    <Sp bg="#eef1f5" cls="sp-blob">
      <div className="bj a" />
      <div className="bj b" />
      <div className="bj c" />
      <div className="bj-t">soft products</div>
    </Sp>
  ),
  'translucent-plastic': () => (
    <Sp bg="#e9eef0" cls="sp-tplas">
      <div className="tp-case">
        <div className="tp-guts"><i /><i /><i /></div>
        <div className="tp-hl" />
      </div>
      <div className="tp-sw">{['#0096a8', '#ff6f3c', '#a4d65e', '#7a5af5', '#ff4fa3'].map((c) => <i key={c} style={{ background: c }} />)}</div>
    </Sp>
  ),
  y3k: () => (
    <Sp bg="#07070a" cls="sp-y3k">
      <div className="y3-orb" />
      <div className="y3-t">ΛЯCHIVE</div>
      <div className="y3-g">⟡ ⌬ ⏃ ⟁ ⏁ ⌖</div>
    </Sp>
  ),
  'linen-leather': () => (
    <Sp cls="sp-linen">
      <div className="ln-head"><span>Notes</span></div>
      <div className="ln-paper">
        <p>Groceries</p>
        <p>Call the bindery</p>
        <p>Order 6 yds linen</p>
      </div>
    </Sp>
  ),
  'aero-glass': () => (
    <Sp cls="sp-aerox">
      <div className="ae-win">
        <div className="ae-bar"><span>Explorer</span><div className="ae-btns"><i /><i /><i className="x" /></div></div>
        <div className="ae-body">{['Pictures', 'Music', 'Gadgets'].map((t) => <div key={t}><b />{t}</div>)}</div>
      </div>
      <div className="aex-orb" />
    </Sp>
  ),
  'frosted-glass': () => (
    <Sp cls="sp-frost">
      <div className="fr-photo" />
      <div className="fr-pane"><span>backdrop-filter: blur(22px)</span></div>
      <div className="fr-sharp">sharp</div>
    </Sp>
  ),
  'spatial-ui': () => (
    <Sp cls="sp-spatial">
      <div className="spa-room" />
      <div className="spa-stage">
        <div className="spa-win a"><b>Photos</b><div className="spa-thumbs">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ background: `hsl(${20 + i * 38} 55% 62%)` }} />)}</div></div>
        <div className="spa-win b"><b>Music</b><div className="spa-disc" /></div>
      </div>
      <div className="spa-orn"><i className="on" /><i /><i /></div>
    </Sp>
  ),
  'flat-two': () => (
    <Sp bg="#f4f6fa" cls="sp-flat2">
      {[['#ff6b6b', 'Inbox', '12'], ['#4dabf7', 'Calendar', '3'], ['#51cf66', 'Tasks', '8']].map(([c, t, n]) => (
        <div key={t} className="f2-card"><i style={{ background: c }} /><span>{t}</span><b style={{ color: c }}>{n}</b></div>
      ))}
      <div className="f2-fab">+</div>
    </Sp>
  ),
  'material-you': () => (
    <Sp bg="#fdf6ee" cls="sp-myou">
      <div className="my-clock">10:42</div>
      <div className="my-row">
        <div className="my-tile a">Wi-Fi</div>
        <div className="my-tile b">Torch</div>
      </div>
      <div className="my-sw"><span>Dynamic colour</span><div className="my-tog"><i /></div></div>
      <div className="my-pal">{['#7b5a2e', '#c69a5d', '#f2d7b0', '#566b3d', '#e9edd3'].map((c) => <i key={c} style={{ background: c }} />)}</div>
    </Sp>
  ),
  'clay-soft-3d': () => (
    <Sp bg="#e9e3f7" cls="sp-clay">
      <div className="cl-a" />
      <div className="cl-b" />
      <div className="cl-c"><span>Play</span></div>
    </Sp>
  ),
  'mesh-gradient': () => (
    <Sp cls="sp-mesh">
      <svg viewBox="0 0 480 300" className="ms-net">
        {[0, 1, 2, 3].map((i) => <path key={'r' + i} d={`M0 ${i * 100} C 160 ${i * 100 + (i % 2 ? 30 : -30)}, 320 ${i * 100 + (i % 2 ? -30 : 30)}, 480 ${i * 100}`} />)}
        {[0, 1, 2, 3, 4].map((i) => <path key={'c' + i} d={`M${i * 120} 0 C ${i * 120 + 30} 100, ${i * 120 - 30} 200, ${i * 120} 300`} />)}
        {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}-${c}`} cx={c * 120} cy={r * 100} r={4} />))}
      </svg>
      <Tag>4 × 5 control points</Tag>
    </Sp>
  ),
  'shader-heroes': () => (
    <Sp cls="sp-shero">
      <div className="sh-field"><i className="a" /><i className="b" /><i className="c" /></div>
      <div className="sh-nav"><b>Nova</b><span>Product · Docs · Pricing</span></div>
      <div className="sh-h">Render the<br />impossible.</div>
      <div className="sh-cta">Start building →</div>
    </Sp>
  ),
  outrun: () => (
    <Sp cls="sp-outrun">
      <div className="or-sky" />
      <div className="or-mtn" />
      <div className="or-road"><div className="or-dash" /></div>
      <div className="or-palm a" />
      <div className="or-palm b" />
      <div className="or-t">TURBO 86</div>
    </Sp>
  ),
  mallsoft: () => (
    <Sp cls="sp-mall">
      <div className="ml-floor" />
      <div className="ml-cols"><i /><i /><i /><i /></div>
      <div className="ml-esc" />
      <div className="ml-fountain"><i /><i /><i /></div>
      <div className="ml-sign">FOOD COURT</div>
      <div className="ml-jp">ショッピングモール</div>
    </Sp>
  ),
  'chromatic-aberration': () => (
    <Sp bg="#0a0a0a" cls="sp-chroma">
      <div className="ca-l r" />
      <div className="ca-l g" />
      <div className="ca-l b" />
      <Tag>lateral CA · edges only</Tag>
    </Sp>
  ),
  datamosh: () => (
    <Sp cls="sp-mosh">
      <Raster
        k="mosh"
        w={160}
        h={100}
        paint={(c, w, h) => {
          const r = rng(77);
          const g = c.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, '#1b3b6f');
          g.addColorStop(0.5, '#e07a5f');
          g.addColorStop(1, '#f2cc8f');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#2a9d8f';
          c.beginPath();
          c.arc(60, 54, 28, 0, Math.PI * 2);
          c.fill();
          // macroblocks dragged along motion vectors
          for (let i = 0; i < 70; i++) {
            const bx = Math.floor(r() * 20) * 8, by = Math.floor(r() * 12) * 8;
            const data = c.getImageData(bx, by, 8, 8);
            const len = 2 + Math.floor(r() * 7);
            for (let s = 1; s <= len; s++) c.putImageData(data, bx + s * 3, by + (r() > 0.7 ? s : 0));
          }
          for (let i = 0; i < 10; i++) {
            const y = Math.floor(r() * h);
            const row = c.getImageData(0, y, w, 2);
            c.putImageData(row, Math.floor((r() - 0.5) * 30), y);
          }
        }}
      />
      <Tag>P-frames without the I-frame</Tag>
    </Sp>
  ),
  cybercore: () => (
    <Sp bg="#020403" cls="sp-cyc">
      <svg viewBox="0 0 480 300" className="cc-globe">
        <g transform="translate(140 150)">
          <circle r={95} />
          {[-60, -30, 0, 30, 60].map((l) => <ellipse key={'l' + l} rx={95 * Math.cos((l * Math.PI) / 180)} ry={8} cy={95 * Math.sin((l * Math.PI) / 180)} />)}
          {[0, 30, 60, 90, 120, 150].map((m) => <ellipse key={'m' + m} rx={95 * Math.abs(Math.cos((m * Math.PI) / 180))} ry={95} />)}
        </g>
      </svg>
      <pre className="cc-code">{'0x3F2A sys.link()\n>> handshake OK\n>> node 07 // live\nfor(i=0;i<∞;i++)\n  dream(i);'}</pre>
      <div className="cc-brk" />
      <div className="cc-bc" />
      <div className="cc-t">CYB3R//C0RE</div>
    </Sp>
  ),

  /* ───────── techniques */
  'noise-fields': () => (
    <div className="sp">
      <Raster
        k="terrain"
        w={160}
        h={100}
        smooth
        paint={(c, w, h) => {
          const img = c.createImageData(w, h);
          const ramp: [number, RGB][] = [[0, rgb('#1d3557')], [0.42, rgb('#457b9d')], [0.47, rgb('#e9d8a6')], [0.53, rgb('#6a994e')], [0.64, rgb('#386641')], [0.72, rgb('#7f5539')], [0.8, rgb('#f8f9fa')]];
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const v = fbm(x / 34 + 3, y / 34 + 7, 6);
              const e = Math.min(1, Math.max(0, (v - 0.32) * 2.1));
              let col = ramp[0][1];
              for (const [t, cc] of ramp) if (e >= t) col = cc;
              const band = Math.abs(((e * 18) % 1) - 0.5) < 0.04 && e > 0.47 ? 0.82 : 1;
              const i = (y * w + x) * 4;
              img.data[i] = col[0] * band;
              img.data[i + 1] = col[1] * band;
              img.data[i + 2] = col[2] * band;
              img.data[i + 3] = 255;
            }
          c.putImageData(img, 0, 0);
        }}
      />
      <Tag>fbm → elevation → biome ramp</Tag>
    </div>
  ),
  dithering: () => (
    <div className="sp">
      <Raster
        k="bitdepth"
        w={240}
        h={150}
        paint={(c, w, h) => {
          const bands = [1, 2, 3, 4];
          const m = bayer(8);
          const bh = h / bands.length;
          bands.forEach((bits, b) => {
            const lv = 2 ** bits - 1;
            for (let y = Math.floor(b * bh); y < Math.floor((b + 1) * bh); y++)
              for (let x = 0; x < w; x++) {
                const v = x / (w - 1);
                const q = Math.min(lv, Math.floor(v * lv + m[y % 8][x % 8]));
                const g = Math.round((q / lv) * 235 + 12);
                px(c, `rgb(${g},${g - 6},${g - 16})`, x, y);
              }
          });
        }}
      />
      <div className="bd-labels">{['1-bit', '2-bit', '3-bit', '4-bit'].map((t) => <span key={t}>{t}</span>)}</div>
    </div>
  ),
  'palette-constrained': () => {
    const pal = ['#1a1c2c', '#5d275d', '#b13e53', '#ef7d57', '#ffcd75'];
    return (
      <div className="sp">
        <Raster k="palc" w={160} h={100} paint={(c, w, h) => paintIndexed(c, dither(sceneBuffer(w, h), w, h, 'atkinson', pal.length), w, h, pal.map(rgb))} />
        <div className="pc-sw">{pal.map((p) => <i key={p} style={{ background: p }} />)}</div>
        <Tag>5 colours · Atkinson</Tag>
      </div>
    );
  },
  'error-diffusion': () => (
    <div className="sp">
      <Raster k="ed-sepia" w={240} h={150} paint={(c, w, h) => paintIndexed(c, dither(sceneBuffer(w, h), w, h, 'fs', 3), w, h, [rgb('#2b1d12'), rgb('#a0703f'), rgb('#f3e3c3')])} />
      <div className="ed-k">
        <span /> <b>●</b> <span>7</span>
        <span>3</span> <span>5</span> <span>1</span>
      </div>
      <Tag>error → neighbours · 3 tones</Tag>
    </div>
  ),
  'fm-stochastic': () => (
    <div className="sp">
      <Raster k="fm-blue" w={480} h={300} paint={(c, w, h) => paintIndexed(c, dither(sceneBuffer(w, h), w, h, 'fs'), w, h, [rgb('#0b3a66'), rgb('#f3efe4')])} />
      <div className="fm-loupe" />
      <Tag>FM · stochastic · blue ink</Tag>
    </div>
  ),
  photocopy: () => (
    <div className="sp">
      <Raster
        k="xerox"
        w={480}
        h={300}
        paint={(c, w, h) => {
          const buf = sceneBuffer(w, h);
          const r = rng(4);
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const i = y * w + x;
              buf[i] = buf[i] * 1.35 - 0.12 - (x < 26 || x > w - 20 ? 0.6 : 0) + (r() - 0.5) * 0.22;
            }
          paintIndexed(c, dither(buf, w, h, 'threshold'), w, h, [rgb('#161514'), rgb('#ecebe6')]);
          c.fillStyle = 'rgba(20,20,20,.55)';
          c.fillRect(312, 0, 2, h);
          for (let i = 0; i < 600; i++) c.fillRect(r() * w, r() * h, 1.5, 1.5);
        }}
      />
      <Tag>generation loss · toner streak</Tag>
    </div>
  ),
  'eight-bit': () => (
    <div className="sp">
      <Raster
        k="platformer"
        w={96}
        h={60}
        paint={(c, w, h) => {
          px(c, '#5c94fc', 0, 0, w, h);
          // clouds
          [[10, 8], [60, 5]].forEach(([x, y]) => { px(c, '#fcfcfc', x, y + 2, 14, 3); px(c, '#fcfcfc', x + 3, y, 8, 2); });
          // hills
          for (let x = 0; x < 40; x++) { const hh = Math.max(0, 14 - Math.abs(x - 20) * 0.8); px(c, '#00a800', x, 48 - hh, 1, hh); }
          // ground bricks
          for (let y = 48; y < h; y++) for (let x = 0; x < w; x++) px(c, (x % 8 === 0 || y % 4 === 0) ? '#7c3c00' : '#c84c0c', x, y);
          // floating blocks
          [34, 42, 50].forEach((x, i) => { px(c, i === 1 ? '#fca044' : '#c84c0c', x, 28, 8, 8); px(c, '#000', x, 35, 8, 1); if (i === 1) { px(c, '#000', x + 3, 30, 2, 1); px(c, '#000', x + 4, 31, 1, 2); px(c, '#000', x + 4, 34, 1, 1); } });
          // hero
          px(c, '#d82800', 70, 38, 6, 3); px(c, '#fca044', 70, 41, 6, 3); px(c, '#000', 74, 41, 1, 1); px(c, '#0058f8', 70, 44, 6, 3); px(c, '#7c3c00', 69, 47, 3, 1); px(c, '#7c3c00', 74, 47, 3, 1);
          // pipe
          px(c, '#00a800', 84, 38, 10, 10); px(c, '#00a800', 83, 35, 12, 4); px(c, '#80d010', 85, 38, 2, 10);
        }}
      />
      <Tag>16 × 16 tiles · scrolling stage</Tag>
    </div>
  ),
  'isometric-pixel': () => (
    <div className="sp">
      <Raster
        k="iso"
        w={160}
        h={100}
        paint={(c, w, h) => {
          px(c, '#2b2d42', 0, 0, w, h);
          const T = 12; // tile half-width; 2:1
          const ox = 80, oy = 12;
          const shade = (hex: string, k: number) => { const [r, g, b] = rgb(hex); return `rgb(${r * k},${g * k},${b * k})`; };
          const cube = (gx: number, gy: number, gz: number, col: string) => {
            const sx = ox + (gx - gy) * T, sy = oy + (gx + gy) * (T / 2) - gz * T;
            c.fillStyle = col;
            for (let dy = 0; dy <= T; dy++) {
              const hw = dy <= T / 2 ? dy * 2 : (T - dy) * 2;
              c.fillRect(sx - hw, sy + dy, hw * 2, 1);
            }
            for (let i = 0; i < T; i++) {
              c.fillStyle = shade(col, 0.78);
              c.fillRect(sx - T + i, sy + T / 2 + Math.floor(i / 2), 1, T);
              c.fillStyle = shade(col, 0.58);
              c.fillRect(sx + i, sy + T - Math.floor(i / 2), 1, T);
            }
          };
          for (let gx = 0; gx < 5; gx++) for (let gy = 0; gy < 5; gy++) cube(gx, gy, -1, '#4a7c59');
          ISO_BLOCKS.forEach(([x, y, z, col]) => cube(x, y, z, col));
        }}
      />
      <Tag>2:1 pixel lines</Tag>
    </div>
  ),
  'fantasy-console': () => (
    <Sp bg="#1d2b53" cls="sp-pico">
      <div className="pi-screen">
        <Raster
          k="pico"
          w={64}
          h={64}
          paint={(c, w, h) => {
            px(c, PICO[1], 0, 0, w, h);
            const r = rng(12);
            for (let i = 0; i < 30; i++) px(c, PICO[7], Math.floor(r() * w), Math.floor(r() * 40));
            for (let y = 0; y < 14; y++) for (let x = 0; x < w; x++) if (Math.sin(x * 0.3) * 3 + 48 < 50 + y) px(c, y < 3 ? PICO[11] : PICO[3], x, 50 + y - 2);
            for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 50) px(c, (x + y) % 3 ? PICO[8] : PICO[14], 32 + x, 24 + y);
            px(c, PICO[10], 29, 21, 2, 2); px(c, PICO[10], 34, 21, 2, 2);
          }}
        />
      </div>
      <div className="pi-side">
        <div className="pi-pal">{PICO.map((p) => <i key={p} style={{ background: p }} />)}</div>
        <pre>{'function _draw()\n cls(1)\n spr(1,x,y)\nend'}</pre>
      </div>
      <Tag>128×128 · 16 colours</Tag>
    </Sp>
  ),

  /* ───────── layout */
  'grid-systems': () => (
    <Sp bg="#f6f4ef" cls="sp-gridsys">
      <div className="gs-cols">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
      <div className="gs-base" />
      <div className="gs-block a">Header</div>
      <div className="gs-block b">Content · 8 col</div>
      <div className="gs-block c">Aside · 4</div>
      <div className="gs-lab">12 columns · 20px gutter · 8px baseline</div>
    </Sp>
  ),
  'column-grid': () => (
    <Sp bg="#f3efe6" cls="sp-news">
      <div className="nw-mast">The Daily Grid</div>
      <div className="nw-rule" />
      <div className="nw-head">Five Columns Agree On Everything</div>
      <div className="nw-cols">
        {Array.from({ length: 5 }, (_, c) => (
          <div key={c}>{Array.from({ length: 11 }, (_, l) => <i key={l} style={{ width: `${l % 5 === 4 ? 55 : 92 + ((c + l) % 3) * 4}%` }} />)}</div>
        ))}
      </div>
    </Sp>
  ),
  'deconstructed-layout': () => (
    <Sp bg="#e8e4dc" cls="sp-decon">
      <div className="dc2-a">RAY</div>
      <div className="dc2-b">GUN</div>
      <div className="dc2-p">read this sideways, or don't. the page has more than one entrance and none of them are marked.</div>
      <div className="dc2-p two">hierarchy is a suggestion</div>
      <div className="dc2-x" />
      <div className="dc2-n">№ 17</div>
    </Sp>
  ),
  'expressive-type': () => (
    <Sp bg="#ff4d2e" cls="sp-expr">
      <span className="ex-a">a</span>
      <span className="ex-g">g</span>
      <span className="ex-r">R</span>
      <span className="ex-y">y</span>
    </Sp>
  ),
  'hero-type': () => (
    <Sp bg="#f2efe8" cls="sp-hero">
      <div className="he-nav"><b>Atelier</b><span>Work · Info · Contact</span></div>
      <div className="he-t">Enormous</div>
      <div className="he-s">↓ scroll</div>
    </Sp>
  ),
  'swiss-revival-web': () => (
    <Sp bg="#fafaf7" cls="sp-swrev">
      <div className="sr-nav"><span>Index</span><span>Projects (24)</span><span>About</span><span className="r">●</span></div>
      <div className="sr-h">Form<br />follows</div>
      <div className="sr-list">{['01 Identity', '02 Editorial', '03 Signage', '04 Web'].map((t) => <div key={t}>{t}</div>)}</div>
    </Sp>
  ),

  /* ───────── motion */
  'cursor-trails': () => <Trails />,
  'hover-states': () => (
    <Sp bg="#f3f0ea" cls="sp-hover">
      {['default', 'hover', 'active', 'focus', 'disabled'].map((s) => (
        <div key={s} className="hv-row"><button className={`hv-b ${s}`}>Continue</button><span>:{s}</span></div>
      ))}
    </Sp>
  ),
  'page-transitions': () => (
    <Sp cls="sp-ptrans">
      <div className="pt-page a"><b>Work</b><i /><i /></div>
      <div className="pt-wipe" />
      <div className="pt-page b"><b>About</b><i /><i /></div>
    </Sp>
  ),
  preloaders: () => <Preloader />,
};
