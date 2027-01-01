"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface FlowShaderBackgroundProps {
  /** Three hex colours blended by the flow. */
  colors?: [string, string, string];
  /** 1 is the default pace. */
  speed?: number;
  children?: ReactNode;
  className?: string;
}

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;uniform vec3 c;
vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(dot(h(i),f),dot(h(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h(i+vec2(0,1)),f-vec2(0,1)),dot(h(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,m=.5;for(int i=0;i<5;i++){v+=m*n(p);p*=2.02;m*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
vec2 q=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));
float f=fbm(p+2.*q+t*.03);
vec3 col=mix(a,b,smoothstep(-.3,.5,f));col=mix(col,c,smoothstep(.1,.8,length(q)));
gl_FragColor=vec4(col,1.);}`;

function hex(h: string): [number, number, number] {
  const v = parseInt(h.replace("#", ""), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/**
 * A full-bleed WebGL layer of slowly folding colour behind its children. It pauses when off
 * screen or when the tab is hidden, draws a single still frame for reduced motion, and falls
 * back to a CSS gradient where WebGL is not available.
 */
export default function FlowShaderBackground({ colors = ["#0f172a", "#6366f1", "#f472b6"], speed = 1, children, className }: FlowShaderBackgroundProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const [c0, c1, c2] = colors;

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv?.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!cv || !gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(U("a"), hex(c0));
    gl.uniform3fv(U("b"), hex(c1));
    gl.uniform3fv(U("c"), hex(c2));

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.max(1, Math.floor(cv.clientWidth * dpr * 0.6));
      cv.height = Math.max(1, Math.floor(cv.clientHeight * dpr * 0.6));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U("r"), cv.width, cv.height);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    let raf = 0, visible = true, t = 12;
    let last = performance.now();
    const draw = (now: number) => {
      t += ((now - last) / 1000) * speed;
      last = now;
      gl.uniform1f(U("t"), t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); if (visible) start(); });
    io.observe(cv);
    const vis = () => { if (!document.hidden) start(); };
    document.addEventListener("visibilitychange", vis);
    start();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [c0, c1, c2, speed, reduce]);

  return (
    <div className={cn("relative isolate overflow-hidden", className)} style={{ background: `linear-gradient(135deg, ${c0}, ${c1} 60%, ${c2})` }}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
