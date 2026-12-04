import { useEffect, useRef, useState } from 'react';
import { colorOf, get, list, nodes, ROOT } from '../data/graph';
import { FONT } from '../engine/layout';
import { camera, invalidate, panBy, screenToWorld, setVelocity, stop, subscribe, viewport, zoomAt } from '../engine/camera';
import { focus } from '../engine/navigate';
import { useStore } from '../store';
import { Background } from './Background';
import { NodeView } from './NodeView';

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Semantic zoom: opacity per depth from on-screen font size. */
export function tierOpacity(depth: number, z: number) {
  const px = FONT[Math.min(depth, 5)] * z;
  const fadeIn = depth === 0 ? 1 : depth === 2 ? smooth(10, 15, px) : smooth(5, 9, px);
  const fadeOut = depth === 0 ? 1 - smooth(260, 640, px) : depth === 1 ? 1 - smooth(240, 560, px) : depth === 2 ? 1 - smooth(420, 900, px) : 1;
  return fadeIn * fadeOut;
}

const MAX_DETAIL = 26;

export function Canvas() {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState<string[]>([]);
  const [detail, setDetail] = useState<Set<string>>(new Set());
  const selected = useStore((s) => s.selected);
  const selRef = useRef<string | null>(null);
  selRef.current = selected;
  const hoverRef = useRef<string | null>(null);

  // ── camera → DOM transform, LOD, edges
  useEffect(() => {
    const world = worldRef.current!;
    const cvs = edgeRef.current!;
    const ctx = cvs.getContext('2d')!;
    let prevKey = '';
    let prevDetail = '';

    const draw = () => {
      const { x, y, z } = camera;
      const W = viewport.w, H = viewport.h;
      const cx = (W - viewport.insetRight) / 2, cy = H / 2;
      world.style.transform = `translate(${cx - x * z}px, ${cy - y * z}px) scale(${z})`;
      const ops = [0, 1, 2, 3, 4, 5].map((d) => tierOpacity(d, z));
      ops.forEach((o, d) => world.style.setProperty(`--o${d}`, o.toFixed(3)));
      world.style.setProperty('--z', z.toFixed(4));
      world.style.setProperty('--iz', (1 / z).toFixed(4));

      // visibility
      const m = 120;
      const a = screenToWorld(-m, -m), b = screenToWorld(W + m, H + m);
      const vis: string[] = [];
      const det: { id: string; d: number }[] = [];
      for (const n of list) {
        const o = ops[Math.min(n.depth, 5)];
        const inView = n.x + n.w / 2 > a.x && n.x - n.w / 2 < b.x && n.y + n.h / 2 > a.y && n.y - n.h / 2 < b.y;
        if (!inView) continue;
        if (o < 0.01 && n.id !== selRef.current) continue;
        vis.push(n.id);
        if (n.depth >= 3 && n.w * z >= 88) det.push({ id: n.id, d: Math.hypot(n.x - x, n.y - y) });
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

      // edges
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cvs.width !== W * dpr || cvs.height !== H * dpr) {
        cvs.width = W * dpr;
        cvs.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const sx = (wx: number) => (wx - x) * z + cx;
      const sy = (wy: number) => (wy - y) * z + cy;

      const hot = new Set<string>();
      for (const id of [selRef.current, hoverRef.current]) {
        let n = id ? nodes.get(id) : undefined;
        while (n) {
          hot.add(n.id);
          n = n.parent ? nodes.get(n.parent) : undefined;
        }
      }

      const curve = (px: number, py: number, qx: number, qy: number, pa: number, qa: number, isRoot: boolean) => {
        const L = Math.hypot(qx - px, qy - py) * 0.42;
        const c1x = isRoot ? px + Math.cos(qa) * L : px + Math.cos(pa) * L;
        const c1y = isRoot ? py + Math.sin(qa) * L : py + Math.sin(pa) * L;
        const c2x = qx - Math.cos(qa) * L, c2y = qy - Math.sin(qa) * L;
        return [sx(px), sy(py), sx(c1x), sy(c1y), sx(c2x), sy(c2y), sx(qx), sy(qy)];
      };

      const hotPaths: [number[], string][] = [];
      ctx.lineCap = 'round';
      for (const n of list) {
        if (!n.parent) continue;
        const p = nodes.get(n.parent)!;
        const o = Math.min(ops[Math.min(n.depth, 5)], 1);
        const isHot = hot.has(n.id);
        const po = ops[Math.min(n.depth - 1, 5)];
        const dust = n.depth >= 3 && po > 0.6 ? (1 - o) * po : 0;
        if (o < 0.01 && !isHot && dust <= 0) continue;
        const pts = curve(p.x, p.y, n.x, n.y, p.angle, n.angle, p.id === ROOT);
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < 8; i += 2) {
          x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]);
          y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]);
        }
        if (x1 < 0 || x0 > W || y1 < 0 || y0 > H) continue;
        if (isHot) {
          hotPaths.push([pts, colorOf(n.id)]);
          continue;
        }
        ctx.strokeStyle = colorOf(n.id);
        ctx.globalAlpha = 0.32 * o + 0.18 * dust;
        ctx.lineWidth = n.depth <= 2 ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1]);
        ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
        ctx.stroke();
      }
      // constellation dots for cards below legibility
      for (const n of list) {
        if (n.depth < 3) continue;
        const pOp = ops[Math.min(n.depth - 1, 5)];
        const dust = pOp > 0.6 ? (1 - ops[Math.min(n.depth, 5)]) * pOp : 0;
        if (dust < 0.02) continue;
        const px = sx(n.x), py = sy(n.y);
        if (px < -4 || py < -4 || px > W + 4 || py > H + 4) continue;
        ctx.globalAlpha = dust * (n.depth === 3 ? 0.85 : 0.6);
        ctx.fillStyle = colorOf(n.id);
        ctx.beginPath();
        ctx.arc(px, py, n.depth === 3 ? 2 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [pts, col] of hotPaths) {
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 2;
        ctx.shadowColor = col;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(pts[0], pts[1]);
        ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // cross-links of the selection
      const sel = selRef.current ? nodes.get(selRef.current) : undefined;
      if (sel) {
        const targets = new Set<string>();
        sel.links?.forEach(([, t]) => targets.add(t));
        list.forEach((m2) => m2.links?.forEach(([, t]) => t === sel.id && targets.add(m2.id)));
        ctx.setLineDash([5, 6]);
        ctx.lineWidth = 1.3;
        ctx.font = '500 10px "JetBrains Mono", monospace';
        for (const tid of targets) {
          const t = nodes.get(tid);
          if (!t) continue;
          const ax = sx(sel.x), ay = sy(sel.y), bx = sx(t.x), by = sy(t.y);
          const mx = (ax + bx) / 2, my = (ay + by) / 2;
          const dx = bx - ax, dy = by - ay;
          const bend = 0.22;
          const qx = mx - dy * bend, qy = my + dx * bend;
          ctx.globalAlpha = 0.55;
          ctx.strokeStyle = '#2b2620';
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo(qx, qy, bx, by);
          ctx.stroke();
          const lx = 0.25 * ax + 0.5 * qx + 0.25 * bx, ly = 0.25 * ay + 0.5 * qy + 0.25 * by;
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#2b2620';
          ctx.fillText(t.name.toUpperCase(), lx + 6, ly - 4);
        }
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    };
    return subscribe(draw);
  }, []);

  // ── input
  useEffect(() => {
    const el = stageRef.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let downAt: { x: number; y: number; id: string | null; t: number } | null = null;
    let dragged = false;
    let lastMove = { x: 0, y: 0, t: 0, vx: 0, vy: 0 };
    let pinch: { d: number; mx: number; my: number } | null = null;
    const touch = () => useStore.getState().markInteracted();

    const idAt = (t: EventTarget | null) => ((t as HTMLElement)?.closest?.('[data-id]') as HTMLElement | null)?.dataset.id ?? null;

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui]')) return;
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stop();
      touch();
      if (pointers.size === 1) {
        downAt = { x: e.clientX, y: e.clientY, id: idAt(e.target), t: performance.now() };
        dragged = false;
        lastMove = { x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, vy: 0 };
        el.classList.add('grabbing');
      } else if (pointers.size === 2) {
        const [p, q] = [...pointers.values()];
        pinch = { d: Math.hypot(p.x - q.x, p.y - q.y), mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 };
        dragged = true;
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) {
        const id = idAt(e.target);
        if (id !== hoverRef.current) {
          hoverRef.current = id;
          useStore.getState().hover(id);
          // repaint edges
          invalidate();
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
        lastMove = { x: e.clientX, y: e.clientY, t: now, vx: (dx / dt) * 0.6 + lastMove.vx * 0.4, vy: (dy / dt) * 0.6 + lastMove.vy * 0.4 };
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
      const k = e.ctrlKey ? 0.012 : 0.0018;
      zoomAt(e.clientX, e.clientY, Math.exp(-dy * k));
    };
    const onDbl = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui], [data-id]')) return;
      zoomAt(e.clientX, e.clientY, 2.4);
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

  // repaint edges when selection changes
  useEffect(() => invalidate(), [selected]);

  return (
    <div className="stage" ref={stageRef}>
      <Background />
      <canvas className="edges" ref={edgeRef} />
      <div className="world" ref={worldRef}>
        {visible.map((id) => {
          const n = get(id)!;
          return <NodeView key={id} n={n} detail={detail.has(id)} selected={selected === id} />;
        })}
      </div>
    </div>
  );
}
