"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface RippleRingShaderProps {
  /** Animation speed multiplier. */
  speed?: number;
  /** Thickness of each ring of light. */
  lineWidth?: number;
  /** How far apart the red, green and blue rings drift (chromatic split). */
  spread?: number;
  /** Amount of angular wobble on the rings. */
  wobble?: number;
  /** Overall brightness. */
  intensity?: number;
  /** RGB tint, each channel 0 to 1. */
  tint?: [number, number, number];
  /** Content shown centred over the shader. */
  children?: ReactNode;
  className?: string;
}

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_width;
uniform float u_spread;
uniform float u_wobble;
uniform float u_intensity;
uniform vec3 u_tint;
const int RINGS = 6;
void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_res) / min(u_res.x, u_res.y);
  float r = length(uv);
  float a = atan(uv.y, uv.x);
  vec3 col = vec3(0.0);
  for (int c = 0; c < 3; c++) {
    float off = float(c) * u_spread;
    float acc = 0.0;
    for (int i = 0; i < RINGS; i++) {
      float fi = float(i);
      float wave = fract(u_time * 0.08 + fi / float(RINGS) - off);
      float radius = wave * 2.4 + u_wobble * sin(a * 5.0 + u_time * 0.9 + fi * 1.7) * wave;
      acc += u_width * (1.0 - wave) * (fi + 1.0) / abs(r - radius);
    }
    col[c] = acc;
  }
  col *= u_tint;
  col = 1.0 - exp(-col * u_intensity);
  float vignette = smoothstep(1.9, 0.2, r);
  gl_FragColor = vec4(col * (0.35 + 0.65 * vignette), 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/** Full-screen WebGL shader of rippling, colour-split rings that expand from the centre. */
export default function RippleRingShader({
  speed = 1,
  lineWidth = 0.0035,
  spread = 0.012,
  wobble = 0.04,
  intensity = 1,
  tint = [1, 1, 1],
  children,
  className,
}: RippleRingShaderProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const uniforms = useRef({ speed, lineWidth, spread, wobble, intensity, tint });

  useEffect(() => {
    uniforms.current = { speed, lineWidth, spread, wobble, intensity, tint };
  }, [speed, lineWidth, spread, wobble, intensity, tint]);

  useEffect(() => {
    const el = canvas.current;
    const host = wrap.current;
    if (!el || !host) return;
    const gl = el.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(prog, "u_res"),
      time: gl.getUniformLocation(prog, "u_time"),
      width: gl.getUniformLocation(prog, "u_width"),
      spread: gl.getUniformLocation(prog, "u_spread"),
      wobble: gl.getUniformLocation(prog, "u_wobble"),
      intensity: gl.getUniformLocation(prog, "u_intensity"),
      tint: gl.getUniformLocation(prog, "u_tint"),
    };

    let raf = 0;
    let visible = true;
    let simTime = 4;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(host.clientWidth * dpr));
      const h = Math.max(1, Math.floor(host.clientHeight * dpr));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const draw = () => {
      const v = uniforms.current;
      gl.uniform2f(u.res, el.width, el.height);
      gl.uniform1f(u.time, simTime);
      gl.uniform1f(u.width, v.lineWidth);
      gl.uniform1f(u.spread, v.spread);
      gl.uniform1f(u.wobble, v.wobble);
      gl.uniform1f(u.intensity, v.intensity);
      gl.uniform3f(u.tint, v.tint[0], v.tint[1], v.tint[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      simTime += dt * uniforms.current.speed;
      draw();
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce || !visible) {
        draw();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    resize();
    start();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce || !visible) draw();
    });
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reduce]);

  return (
    <div ref={wrap} className={cn("relative isolate flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-black text-white", className)}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 size-full" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.55)_100%)]" />
      {children ?? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="px-6 text-center"
        >
          <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">Ripple Ring Shader</h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-white/70 sm:text-base">Colour-split rings of light, drawn live on the GPU.</p>
        </motion.div>
      )}
    </div>
  );
}
