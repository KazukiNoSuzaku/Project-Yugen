import { useEffect, useRef, useState } from 'react';
import { descendants, get, list, nodes } from '../data/graph';
import type { TaxNode } from '../data/types';
import { isCard } from '../engine/layout';
import { camera, invalidate, panBy, screenToWorld, setVelocity, stop, subscribe, viewport, zoomAt } from '../engine/camera';
import { focus } from '../engine/navigate';
import { useStore } from '../store';
import { Background } from './Background';
import { NodeView } from './NodeView';

const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Semantic zoom: what is visible at a given zoom level. */
export function lod(z: number) {
  return {
    o0: 1 - sm(0.05, 0.09, z),
    of: 1 - sm(0.042, 0.072, z), // formations
    oc: 1 - sm(0.042, 0.065, z), // pillar captions
    ow: sm(0.05, 0.08, z) * (1 - sm(0.3, 0.55, z)), // pillar watermarks
    od: sm(0.055, 0.085, z) * (1 - sm(1.2, 2.2, z)), // domain captions
    o3: sm(0.036, 0.06, z),
    o4: sm(0.06, 0.1, z),
    o5: sm(0.1, 0.16, z),
    fog4: 0.6 * (1 - sm(0.22, 0.45, z)),
    fog5: 0.7 * (1 - sm(0.4, 0.8, z)),
    cap3: sm(0.38, 0.6, z),
    cap4: sm(0.55, 0.85, z),
    cap5: sm(0.75, 1.1, z),
  };
}
type Lod = ReturnType<typeof lod>;

const opOf = (n: TaxNode, L: Lod) => {
  if (n.depth === 0) return L.o0;
  if (n.depth === 1) return Math.max(L.of, L.oc, L.ow);
  if (!isCard(n)) return L.od;
  const d = Math.max(3, Math.min(n.depth, 5));
  return d === 3 ? L.o3 : d === 4 ? L.o4 : L.o5;
};

const MAX_DETAIL = 64;

export function Canvas() {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState<string[]>([]);
  const [detail, setDetail] = useState<Set<string>>(new Set());
  const [forms, setForms] = useState(true);
  const selected = useStore((s) => s.selected);
  const selRef = useRef<string | null>(null);
  selRef.current = selected;

  const kin = new Set<string>();
  if (selected) {
    const s = get(selected);
    if (s && isCard(s)) descendants(selected).forEach((d) => d.id !== selected && kin.add(d.id));
  }

  // ── camera → transform, LOD, cross-links
  useEffect(() => {
    const world = worldRef.current!;
    const cvs = edgeRef.current!;
    const ctx = cvs.getContext('2d')!;
    let prevKey = '', prevDetail = '', prevForms = true;

    const draw = () => {
      const { x, y, z } = camera;
      const W = viewport.w, H = viewport.h;
      const cx = (W - viewport.insetRight) / 2, cy = H / 2;
      world.style.transform = `translate(${cx - x * z}px, ${cy - y * z}px) scale(${z})`;
      const L = lod(z);
      for (const [k, v] of Object.entries(L)) world.style.setProperty(`--${k}`, v.toFixed(3));
      world.style.setProperty('--iz', (1 / z).toFixed(3));

      const m = 200;
      const a = screenToWorld(-m, -m), b = screenToWorld(W + m, H + m);
      const vis: string[] = [];
      const det: { id: string; d: number }[] = [];
      for (const n of list) {
        const pad = n.depth === 1 ? n.w : 0; // watermarks overflow the box
        if (n.x + n.w / 2 + pad < a.x || n.x - n.w / 2 - pad > b.x || n.y + n.h / 2 + pad < a.y || n.y - n.h / 2 - pad > b.y) continue;
        if (opOf(n, L) < 0.01 && n.id !== selRef.current) continue;
        vis.push(n.id);
        if (isCard(n) && n.w * z >= 36) det.push({ id: n.id, d: Math.hypot(n.x - x, n.y - y) });
      }
      const key = vis.join('|');
      if (key !== prevKey) {
        prevKey = key;
        setVisible(vis);
      }
      det.sort((p, q) => p.d - q.d);
      const dk = det.slice(0, MAX_DETAIL).map((d) => d.id).sort().join('|');
      if (dk !== prevDetail) {
        prevDetail = dk;
        setDetail(new Set(dk ? dk.split('|') : []));
      }
      const f = L.of > 0.01;
      if (f !== prevForms) {
        prevForms = f;
        setForms(f);
      }

      // cross-links of the selection: fine graphite threads
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cvs.width !== W * dpr || cvs.height !== H * dpr) {
        cvs.width = W * dpr;
        cvs.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const sel = selRef.current ? nodes.get(selRef.current) : undefined;
      if (!sel) return;
      const sx = (wx: number) => (wx - x) * z + cx;
      const sy = (wy: number) => (wy - y) * z + cy;
      const targets = new Set<string>();
      sel.links?.forEach(([, t]) => targets.add(t));
      list.forEach((o) => o.links?.forEach(([, t]) => t === sel.id && targets.add(o.id)));
      ctx.setLineDash([2, 5]);
      ctx.lineWidth = 1;
      ctx.font = 'italic 13px "Instrument Serif", serif';
      for (const tid of targets) {
        const t = nodes.get(tid);
        if (!t) continue;
        const ax = sx(sel.x), ay = sy(sel.y), bx = sx(t.x), by = sy(t.y);
        const qx = (ax + bx) / 2 - (by - ay) * 0.2, qy = (ay + by) / 2 + (bx - ax) * 0.2;
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = '#2b2620';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(qx, qy, bx, by);
        ctx.stroke();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#2b2620';
        ctx.fillText(t.name, 0.25 * ax + 0.5 * qx + 0.25 * bx + 6, 0.25 * ay + 0.5 * qy + 0.25 * by - 4);
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    };
    return subscribe(draw);
  }, []);

  // ── input
  useEffect(() => {
    const el = stageRef.current!;
    const world = worldRef.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let downAt: { x: number; y: number; id: string | null } | null = null;
    let dragged = false;
    let lastMove = { t: 0, vx: 0, vy: 0 };
    let pinch: { d: number; mx: number; my: number } | null = null;
    let hover: string | null = null;
    const touch = () => useStore.getState().markInteracted();
    const idAt = (t: EventTarget | null) => ((t as HTMLElement)?.closest?.('[data-id]') as HTMLElement | null)?.dataset.id ?? null;

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui]')) return;
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stop();
      touch();
      if (pointers.size === 1) {
        downAt = { x: e.clientX, y: e.clientY, id: idAt(e.target) };
        dragged = false;
        lastMove = { t: performance.now(), vx: 0, vy: 0 };
        el.classList.add('grabbing');
      } else if (pointers.size === 2) {
        const [p, q] = [...pointers.values()];
        pinch = { d: Math.hypot(p.x - q.x, p.y - q.y), mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 };
        dragged = true;
      }
    };
    const onMove = (e: PointerEvent) => {
      // gentle parallax for formations
      world.style.setProperty('--mx', ((e.clientX / viewport.w) * 2 - 1).toFixed(3));
      world.style.setProperty('--my', ((e.clientY / viewport.h) * 2 - 1).toFixed(3));
      if (!pointers.has(e.pointerId)) {
        const id = idAt(e.target);
        if (id !== hover) {
          hover = id;
          useStore.getState().hover(id);
        }
        return;
      }
      const prev = pointers.get(e.pointerId)!;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pointers.size === 2) {
        const [p, q] = [...pointers.values()];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        panBy(mx - pinch.mx, my - pinch.my);
        zoomAt(mx, my, d / pinch.d);
        pinch = { d, mx, my };
        return;
      }
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) dragged = true;
      if (dragged) {
        panBy(dx, dy);
        const now = performance.now();
        const dt = Math.max(1, now - lastMove.t);
        lastMove = { t: now, vx: (dx / dt) * 0.6 + lastMove.vx * 0.4, vy: (dy / dt) * 0.6 + lastMove.vy * 0.4 };
      }
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size > 0) return;
      el.classList.remove('grabbing');
      if (!dragged && downAt?.id) focus(downAt.id);
      else if (dragged && performance.now() - lastMove.t < 60) setVelocity(lastMove.vx, lastMove.vy);
      downAt = null;
    };
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui]')) return;
      e.preventDefault();
      touch();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      if (!e.ctrlKey && e.deltaMode === 0 && Math.abs(e.deltaX) > Math.abs(dy) * 0.6) {
        panBy(-e.deltaX, -e.deltaY);
        return;
      }
      zoomAt(e.clientX, e.clientY, Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0018)));
    };
    const onDbl = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui]')) return;
      const id = idAt(e.target);
      const n = id ? get(id) : undefined;
      if (n && isCard(n)) useStore.getState().setZoom(n.id);
      else if (!id) zoomAt(e.clientX, e.clientY, 2.4);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('dblclick', onDbl);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('dblclick', onDbl);
    };
  }, []);

  useEffect(() => invalidate(), [selected]);

  return (
    <div className="stage" ref={stageRef}>
      <Background />
      <div className="world" ref={worldRef}>
        {visible.map((id) => {
          const n = get(id)!;
          return <NodeView key={id} n={n} detail={detail.has(id)} selected={selected === id} kin={kin.has(id)} form={forms} />;
        })}
      </div>
      <canvas className="edges" ref={edgeRef} />
    </div>
  );
}
