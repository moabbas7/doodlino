"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m;
uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n(p); p *= 2.; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 p = uv * vec2(r.x / r.y, 1.) * 1.5;
  vec2 q = vec2(fbm(p + t*.05), fbm(p + vec2(5.2, 1.3) - t*.04));
  vec2 w = vec2(fbm(p + 3.*q + vec2(1.7, 9.2) + m*.5), fbm(p + 3.*q + vec2(8.3, 2.8)));
  float f = fbm(p + 2.4*w);
  vec3 col = mix(c1, c2, clamp(f*1.7, 0., 1.));
  col = mix(col, c3, clamp(length(q)*.85, 0., 1.));
  col = mix(col, c4, clamp(w.y*w.y*1.5, 0., 1.));
  col += (h(gl_FragCoord.xy + t) - .5) * .035;
  gl_FragColor = vec4(col, 1.);
}`;

function hexToVec(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** A full-screen hero over a flowing WebGL gradient, with a waitlist form. */
export function ShaderGradientHero({
  brand = "Lumen",
  badge = "v2 is live — see what's new",
  title = "Build the product. Skip the busywork.",
  description = "Lumen plans your sprints, writes the tickets and keeps everyone in sync, so your team can just ship.",
  colors = ["#0b0b2b", "#4f46e5", "#ec4899", "#fbbf24"],
  onJoin,
  className,
}: {
  brand?: string;
  badge?: string;
  title?: string;
  description?: string;
  /** Four hex colours mixed by the shader, darkest first. */
  colors?: [string, string, string, string];
  onJoin?: (email: string) => void;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const key = colors.join();

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext("webgl", { antialias: false, preserveDrawingBuffer: false });
    if (!gl) return; // the CSS gradient behind the canvas stays visible
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const cols = key.split(",");
    ["c1", "c2", "c3", "c4"].forEach((c, i) => gl.uniform3fv(u(c), hexToVec(cols[i])));
    const ur = u("r");
    const ut = u("t");
    const um = u("m");
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const scale = 0.5; // render at half resolution; the blur hides it

    const resize = () => {
      el.width = Math.max(1, Math.floor(el.clientWidth * scale));
      el.height = Math.max(1, Math.floor(el.clientHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(ur, el.width, el.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      if (!still) raf = requestAnimationFrame(frame);
      if (!visible && !still) return;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      gl.uniform1f(ut, still ? 12 : (now - start) / 1000);
      gl.uniform2f(um, mouse.x, -mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [key]);

  return (
    <section
      className={cn("relative flex h-svh min-h-[640px] w-full flex-col overflow-hidden text-white", className)}
      style={{ background: `radial-gradient(circle at 30% 30%, ${colors[1]}, transparent 60%), radial-gradient(circle at 75% 70%, ${colors[2]}, transparent 55%), ${colors[0]}` }}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div aria-hidden className="absolute inset-0 bg-black/20" />

      <header className="relative z-10 mx-auto mt-5 flex w-[min(94%,900px)] items-center justify-between rounded-full border border-white/20 bg-white/10 py-2 pr-2 pl-5 backdrop-blur-xl">
        <span className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-4" /> {brand}
        </span>
        <nav className="hidden gap-7 text-sm text-white/80 md:flex">
          {["Product", "Customers", "Pricing", "Changelog"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
          Sign in
        </a>
      </header>

      <div className="relative z-10 mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 text-center">
        <a href="#" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs backdrop-blur hover:bg-white/15">
          <span className="rounded-full bg-white px-1.5 py-px text-[10px] font-bold text-black">NEW</span>
          {badge}
          <ArrowRight className="size-3" />
        </a>
        <h1 className="mt-6 text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance drop-shadow-sm">{title}</h1>
        <p className="mt-5 max-w-xl text-lg text-white/80">{description}</p>
        {joined ? (
          <p role="status" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white/15 px-5 text-sm backdrop-blur">
            <Check className="size-4" /> You&rsquo;re on the list. We&rsquo;ll email {email}.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setJoined(true);
              onJoin?.(email);
            }}
            className="mt-8 flex w-full max-w-md items-center gap-1.5 rounded-full border border-white/25 bg-white/10 p-1.5 backdrop-blur-xl focus-within:ring-4 focus-within:ring-white/20"
          >
            <label htmlFor="sg-email" className="sr-only">
              Email
            </label>
            <input
              id="sg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-white/60"
            />
            <button type="submit" className="h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-transform active:scale-95">
              Join waitlist
            </button>
          </form>
        )}
        <div className="mt-6 flex items-center gap-3 text-sm text-white/75">
          <div className="flex -space-x-2">
            {["#f97316", "#22d3ee", "#a3e635", "#f472b6"].map((c, i) => (
              <span key={c} className="size-7 rounded-full border-2 border-white/80 text-[10px] leading-6 font-bold text-black" style={{ background: c }}>
                {"AKSM"[i]}
              </span>
            ))}
          </div>
          2,400+ teams already waiting
        </div>
      </div>
    </section>
  );
}

export default ShaderGradientHero;
