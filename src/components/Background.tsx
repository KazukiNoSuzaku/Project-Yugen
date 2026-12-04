import { useEffect, useRef } from 'react';
import { get, nebulae, softOf } from '../data/graph';
import { camera, viewport } from '../engine/camera';
import { useStore } from '../store';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec3 uCam;
uniform float uTime;
uniform float uScale;
uniform vec4 uNeb[7];
uniform vec3 uCol[7];
uniform vec4 uFocus;
uniform vec3 uFocusCol;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; }
  return v;
}
float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(.5, a.y * .75))); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(.5 * a) * .25 + bayer2(a); }

float dots(vec2 w, float s){
  vec2 g = (fract(w / s + .5) - .5) * s * uCam.z;
  return 1. - smoothstep(.55, 1.35, length(g));
}

void main(){
  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) * uScale;
  vec2 w = uCam.xy + (css - uCenter) / uCam.z;
  vec3 paper = vec3(.957, .933, .890);
  vec3 col = paper;

  vec2 q = w * .00016;
  float warp = fbm(q + vec2(fbm(q * 1.7 + uTime * .015), fbm(q * 1.3 - uTime * .011)) * 1.8);
  vec3 acc = vec3(0.);
  float wsum = 0.;
  for (int i = 0; i < 7; i++){
    vec2 d = (w - uNeb[i].xy) / uNeb[i].z;
    float g = exp(-dot(d, d) * 1.2);
    acc += uCol[i] * g;
    wsum += g;
  }
  vec3 tint = acc / max(wsum, 1e-4);
  col = mix(col, tint, clamp(wsum, 0., 1.) * (.16 + .42 * warp * warp));

  vec2 fd = (w - uFocus.xy) / uFocus.w;
  col = mix(col, uFocusCol, exp(-dot(fd, fd) * 2.2) * .38 * uFocus.z);

  float L = log(26. / uCam.z) / log(4.);
  float k = ceil(L);
  float s = pow(4., k);
  float t = k - L;
  float dd = .5 * dots(w, s) + .3 * smoothstep(.35, 1., t) * dots(w, s / 4.);
  col = mix(col, vec3(.36, .32, .27), dd * .22);

  float fib = noise(css * vec2(.9, .08)) * .5 + noise(css * .35) * .5;
  col -= (fib - .5) * .018;
  vec2 uv = css / uView - .5;
  col *= 1. - dot(uv, uv) * .16;
  col += (hash(css + fract(uTime) * 61.) - .5) * .02;

  float Q = 64.;
  col = floor(col * Q + bayer8(gl_FragCoord.xy)) / Q;
  gl_FragColor = vec4(col, 1.);
}`;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cvs = ref.current!;
    const gl = cvs.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      res: U('uRes'), view: U('uView'), center: U('uCenter'), cam: U('uCam'), time: U('uTime'), scale: U('uScale'),
      neb: U('uNeb'), col: U('uCol'), focus: U('uFocus'), focusCol: U('uFocusCol'),
    };
    gl.uniform4fv(u.neb, nebulae.flatMap((n) => [n.x, n.y, n.r, 0]));
    gl.uniform3fv(u.col, nebulae.flatMap((n) => hex(n.color)));

    const focus = { x: 0, y: 0, s: 0, r: 2000, col: [0.9, 0.85, 0.78] };
    let raf = 0;
    const t0 = performance.now();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dpr = window.devicePixelRatio || 1;
      const k = dpr >= 2 ? 1 : 0.5; // render at ~css px for crisp dither cells
      const W = Math.floor(viewport.w * dpr * k * (dpr >= 2 ? 1 / dpr : 1));
      const H = Math.floor(viewport.h * dpr * k * (dpr >= 2 ? 1 / dpr : 1));
      if (cvs.width !== W || cvs.height !== H) {
        cvs.width = W;
        cvs.height = H;
      }
      gl.viewport(0, 0, W, H);
      const sel = useStore.getState().selected;
      const n = sel ? get(sel) : undefined;
      if (n) {
        focus.x += (n.x - focus.x) * 0.08;
        focus.y += (n.y - focus.y) * 0.08;
        focus.r += (Math.max(n.w, n.h) * 2.2 - focus.r) * 0.08;
        focus.col = hex(softOf(n.id));
      }
      focus.s += ((n ? 1 : 0) - focus.s) * 0.06;
      gl.uniform2f(u.res, W, H);
      gl.uniform2f(u.view, viewport.w, viewport.h);
      gl.uniform2f(u.center, (viewport.w - viewport.insetRight) / 2, viewport.h / 2);
      gl.uniform3f(u.cam, camera.x, camera.y, camera.z);
      gl.uniform1f(u.time, (performance.now() - t0) / 1000);
      gl.uniform1f(u.scale, viewport.w / W);
      gl.uniform4f(u.focus, focus.x, focus.y, focus.s, focus.r);
      gl.uniform3f(u.focusCol, focus.col[0], focus.col[1], focus.col[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas className="bg" ref={ref} />;
}
