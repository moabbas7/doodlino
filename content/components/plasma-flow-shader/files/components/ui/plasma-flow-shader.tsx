"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export interface PlasmaFlowShaderProps {
  children?: ReactNode;
  /** Three colours blended by the shader: deep base, mid tone, highlight. */
  colors?: [string, string, string];
  /** 0.5 = calm, 1 = normal, 2 = fast. */
  speed?: number;
  /** Strength of the bright highlight streaks, 0 to 1.5. */
  intensity?: number;
  /** Fine film grain on top, 0 to 0.15. */
  grain?: number;
  className?: string;
}

const DEFAULT_COLORS: [string, string, string] = ["#070a1f", "#5b3df5", "#2ee6d6"];

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uIntensity;
uniform float uGrain;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += amp * noise(p);
    p = rot * p * 2.02 + 3.1;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.2;
  float t = uTime * 0.08;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.5 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(p + 3.0 * r);

  vec3 col = mix(uA, uB, clamp(f * f * 2.4, 0.0, 1.0));
  col = mix(col, uC, clamp(length(q) * length(r) * 0.9 * uIntensity, 0.0, 1.0));
  col += uC * pow(clamp(r.x * r.y * 1.6, 0.0, 1.0), 3.0) * 0.55 * uIntensity;

  // vignette keeps the edges deep so foreground text stays readable
  float vig = smoothstep(1.25, 0.25, length((uv - 0.5) * vec2(1.15, 1.35)));
  col = mix(uA, col, 0.35 + 0.65 * vig);

  col += (hash(uv * uRes + fract(uTime)) - 0.5) * uGrain;
  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * A real-time GLSL plasma made of domain-warped noise, rendered with Three.js on one
 * full-bleed canvas behind your content. Pauses off screen and when the tab is hidden,
 * and shows a still frame for reduced motion.
 */
export default function PlasmaFlowShader({
  children,
  colors = DEFAULT_COLORS,
  speed = 1,
  intensity = 1,
  grain = 0.05,
  className,
}: PlasmaFlowShaderProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const speedRef = useRef(speed);
  const reduce = useReducedMotion();
  const [c1, c2, c3] = colors;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: the wrapper's solid colour stays as the fallback
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 12 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uA: { value: new THREE.Color(DEFAULT_COLORS[0]) },
        uB: { value: new THREE.Color(DEFAULT_COLORS[1]) },
        uC: { value: new THREE.Color(DEFAULT_COLORS[2]) },
        uIntensity: { value: 1 },
        uGrain: { value: 0.05 },
      },
    });
    materialRef.current = material;
    scene.add(new THREE.Mesh(geometry, material));

    let raf = 0;
    let visible = true;
    let last = performance.now();

    const draw = () => renderer.render(scene, camera);
    drawRef.current = draw;

    const resize = () => {
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
      material.uniforms.uRes.value.set(w, h);
      draw();
    };

    const loop = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      material.uniforms.uTime.value += dt * speedRef.current;
      draw();
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (still || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    start();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      materialRef.current = null;
      drawRef.current = () => {};
    };
  }, []);

  useEffect(() => {
    speedRef.current = speed;
    const m = materialRef.current;
    if (!m) return;
    m.uniforms.uA.value.set(c1);
    m.uniforms.uB.value.set(c2);
    m.uniforms.uC.value.set(c3);
    m.uniforms.uIntensity.value = intensity;
    m.uniforms.uGrain.value = grain;
    drawRef.current();
  }, [c1, c2, c3, speed, intensity, grain]);

  return (
    <div
      ref={wrapRef}
      className={cn("relative isolate min-h-[520px] w-full overflow-hidden text-white", className)}
      style={{ backgroundColor: c1 }}
    >
      <motion.canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 -z-10 block size-full"
        initial={reduce ? false : { opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      />
      {children}
    </div>
  );
}
