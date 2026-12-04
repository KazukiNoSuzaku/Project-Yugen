import { useEffect, useRef } from 'react';
import { colorOf, list, worldBounds } from '../data/graph';
import { camera, invalidate, screenToWorld, stop, subscribe, viewport } from '../engine/camera';

const SIZE = 168;

export function Minimap() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cvs = ref.current!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cvs.width = SIZE * dpr;
    cvs.height = SIZE * dpr;
    const ctx = cvs.getContext('2d')!;
    const B = worldBounds;
    const s = (SIZE - 16) / Math.max(B.w, B.h);
    const mx = (x: number) => 8 + (x - B.x0) * s + ((SIZE - 16) - B.w * s) / 2;
    const my = (y: number) => 8 + (y - B.y0) * s + ((SIZE - 16) - B.h * s) / 2;

    const base = document.createElement('canvas');
    base.width = cvs.width;
    base.height = cvs.height;
    const b = base.getContext('2d')!;
    b.scale(dpr, dpr);
    for (const n of list) {
      b.fillStyle = colorOf(n.id);
      b.globalAlpha = n.depth <= 2 ? 0.95 : 0.55;
      const r = n.depth === 0 ? 3 : n.depth === 1 ? 2.6 : n.depth === 2 ? 1.6 : 0.9;
      b.beginPath();
      b.arc(mx(n.x), my(n.y), r, 0, Math.PI * 2);
      b.fill();
    }

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.drawImage(base, 0, 0);
      ctx.scale(dpr, dpr);
      const a = screenToWorld(0, 0), c = screenToWorld(viewport.w - viewport.insetRight, viewport.h);
      const x0 = mx(a.x), y0 = my(a.y), x1 = mx(c.x), y1 = my(c.y);
      ctx.strokeStyle = '#f4efe6';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.9;
      ctx.strokeRect(x0, y0, Math.max(3, x1 - x0), Math.max(3, y1 - y0));
      ctx.fillStyle = 'rgba(244,239,230,.06)';
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.globalAlpha = 1;
    };
    const unsub = subscribe(draw);

    const move = (e: PointerEvent) => {
      const r = cvs.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      stop();
      camera.x = B.x0 + (px - 8 - ((SIZE - 16) - B.w * s) / 2) / s;
      camera.y = B.y0 + (py - 8 - ((SIZE - 16) - B.h * s) / 2) / s;
      invalidate();
    };
    let down = false;
    const pd = (e: PointerEvent) => { down = true; cvs.setPointerCapture(e.pointerId); move(e); };
    const pm = (e: PointerEvent) => down && move(e);
    const pu = () => (down = false);
    cvs.addEventListener('pointerdown', pd);
    cvs.addEventListener('pointermove', pm);
    cvs.addEventListener('pointerup', pu);
    return () => {
      unsub();
      cvs.removeEventListener('pointerdown', pd);
      cvs.removeEventListener('pointermove', pm);
      cvs.removeEventListener('pointerup', pu);
    };
  }, []);
  return <canvas ref={ref} className="minimap" style={{ width: SIZE, height: SIZE }} />;
}
