"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrbitGlobeMarker {
  /** Latitude in degrees (-90 to 90). */
  lat: number;
  /** Longitude in degrees (-180 to 180). */
  lon: number;
  label: string;
}

export interface WireframeOrbitGlobeProps {
  markers?: OrbitGlobeMarker[];
  /** CSS color for the wireframe and land dots. Defaults to the theme foreground. */
  color?: string;
  /** CSS color for markers. Defaults to the theme's --chart-3 token. */
  markerColor?: string;
  /** Idle spin in degrees per second. 0 turns it off. */
  autoRotateSpeed?: number;
  /** Show the zoom and reset buttons. */
  showControls?: boolean;
  className?: string;
  "aria-label"?: string;
}

const DEFAULT_MARKERS: OrbitGlobeMarker[] = [
  { lat: 40.71, lon: -74.0, label: "New York" },
  { lat: 51.51, lon: -0.13, label: "London" },
  { lat: 35.68, lon: 139.69, label: "Tokyo" },
  { lat: 1.35, lon: 103.82, label: "Singapore" },
  { lat: -33.87, lon: 151.21, label: "Sydney" },
  { lat: -23.55, lon: -46.63, label: "São Paulo" },
  { lat: 25.2, lon: 55.27, label: "Dubai" },
];

// Very rough land shapes: [lat, lon, radiusLat, radiusLon] ellipses.
const LAND: [number, number, number, number][] = [
  [52, -105, 16, 28], [38, -92, 10, 20], [64, -150, 7, 18], [24, -103, 8, 9], [70, -100, 7, 28],
  [74, -42, 9, 13], [15, -88, 5, 6], [-4, -63, 13, 15], [-20, -55, 11, 11], [-38, -66, 10, 5],
  [49, 12, 9, 17], [62, 18, 8, 12], [40, -4, 4, 5], [54, -2, 4, 3], [18, 10, 11, 22],
  [2, 20, 12, 13], [-18, 26, 11, 10], [-30, 24, 5, 7], [26, 45, 8, 10], [58, 90, 14, 50],
  [42, 85, 10, 30], [30, 105, 12, 18], [21, 79, 8, 8], [14, 102, 7, 6], [36, 138, 5, 4],
  [-2, 115, 5, 14], [-25, 134, 10, 17], [-42, 172, 4, 3], [65, 60, 7, 18], [-6, 142, 3, 6],
];

const DEG = Math.PI / 180;

function toVec(lat: number, lon: number, r: number) {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function isLand(lat: number, lon: number) {
  for (const [la, lo, rl, ro] of LAND) {
    let d = lon - lo;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    const a = (lat - la) / rl;
    const b = d / ro;
    if (a * a + b * b <= 1) return true;
  }
  return false;
}

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(32, 32, 28, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

const MIN_Z = 2.3;
const MAX_Z = 5.2;
const START_Z = 3.4;

export default function WireframeOrbitGlobe({
  markers = DEFAULT_MARKERS,
  color,
  markerColor,
  autoRotateSpeed = 8,
  showControls = true,
  className,
  "aria-label": ariaLabel = "Interactive globe. Drag or use arrow keys to rotate, plus and minus to zoom.",
}: WireframeOrbitGlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const ctrl = useRef({ rotX: 0.35, rotY: -1.2, velX: 0, velY: 0, zoom: START_Z, targetZoom: START_Z, dragging: false, idle: 0 });

  useEffect(() => {
    const wrap = wrapRef.current;
    const mount = mountRef.current;
    if (!wrap || !mount) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = ctrl.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, state.zoom);

    const globe = new THREE.Group();
    scene.add(globe);

    // Occluder so back-side lines fade behind the sphere.
    const occGeo = new THREE.SphereGeometry(0.995, 48, 48);
    const occMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    occMat.colorWrite = false;
    const occluder = new THREE.Mesh(occGeo, occMat);
    occluder.renderOrder = -1;
    globe.add(occluder);

    // Wireframe graticule.
    const linePts: number[] = [];
    const seg = 72;
    for (let lat = -75; lat <= 75; lat += 15) {
      for (let i = 0; i < seg; i++) {
        const a = toVec(lat, (i / seg) * 360 - 180, 1);
        const b = toVec(lat, ((i + 1) / seg) * 360 - 180, 1);
        linePts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    for (let lon = -180; lon < 180; lon += 15) {
      for (let i = 0; i < seg / 2; i++) {
        const a = toVec(-90 + (i / (seg / 2)) * 180, lon, 1);
        const b = toVec(-90 + ((i + 1) / (seg / 2)) * 180, lon, 1);
        linePts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
    const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.16 });
    globe.add(new THREE.LineSegments(lineGeo, lineMat));

    // Land dots on a fibonacci sphere.
    const tex = dotTexture();
    const dots: number[] = [];
    const N = 12000;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const lat = Math.asin(y) / DEG;
      let lon = ((i * golden) / DEG) % 360;
      if (lon > 180) lon -= 360;
      if (isLand(lat, lon)) {
        const v = toVec(lat, lon, 1.004);
        dots.push(v.x, v.y, v.z);
      }
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(dots, 3));
    const dotMat = new THREE.PointsMaterial({ size: 0.022, map: tex, transparent: true, alphaTest: 0.4, opacity: 0.85 });
    globe.add(new THREE.Points(dotGeo, dotMat));

    // Markers with halo rings.
    const mPts: number[] = [];
    for (const m of markers) {
      const v = toVec(m.lat, m.lon, 1.02);
      mPts.push(v.x, v.y, v.z);
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.Float32BufferAttribute(mPts, 3));
    const mMat = new THREE.PointsMaterial({ size: 0.07, map: tex, transparent: true, alphaTest: 0.3 });
    globe.add(new THREE.Points(mGeo, mMat));
    const haloMat = new THREE.PointsMaterial({ size: 0.16, map: tex, transparent: true, opacity: 0.25, depthWrite: false });
    globe.add(new THREE.Points(mGeo, haloMat));

    const applyColors = () => {
      const cs = getComputedStyle(wrap);
      const base = color || cs.color;
      const mark = markerColor || cs.getPropertyValue("--chart-3").trim() || "#3b82f6";
      const c1 = new THREE.Color();
      const c2 = new THREE.Color();
      try {
        c1.setStyle(base);
      } catch {
        c1.set("#888888");
      }
      try {
        c2.setStyle(mark);
      } catch {
        c2.set("#3b82f6");
      }
      lineMat.color.copy(c1);
      dotMat.color.copy(c1);
      mMat.color.copy(c2);
      haloMat.color.copy(c2);
    };
    applyColors();
    const themeObs = new MutationObserver(applyColors);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(mount);

    // Pointer controls.
    let lastX = 0;
    let lastY = 0;
    const el = renderer.domElement;
    el.style.touchAction = "none";
    el.style.cursor = "grab";
    const onDown = (e: PointerEvent) => {
      state.dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      state.velX = state.velY = 0;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!state.dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.velY = dx * 0.005;
      state.velX = dy * 0.005;
      state.rotY += state.velY;
      state.rotX = THREE.MathUtils.clamp(state.rotX + state.velX, -1.2, 1.2);
      state.idle = 0;
    };
    const onUp = (e: PointerEvent) => {
      state.dragging = false;
      el.style.cursor = "grab";
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      state.targetZoom = THREE.MathUtils.clamp(state.targetZoom + e.deltaY * 0.002, MIN_Z, MAX_Z);
      state.idle = 0;
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible) return;
      if (!state.dragging) {
        state.rotY += state.velY;
        state.rotX = THREE.MathUtils.clamp(state.rotX + state.velX, -1.2, 1.2);
        state.velX *= 0.92;
        state.velY *= 0.92;
        state.idle += dt;
        if (!reduce && autoRotateSpeed && state.idle > 1.5) state.rotY += autoRotateSpeed * DEG * dt;
      }
      state.zoom += (state.targetZoom - state.zoom) * (reduce ? 1 : 0.12);
      camera.position.z = state.zoom;
      globe.rotation.set(state.rotX, state.rotY, 0);
      const pulse = reduce ? 0.25 : 0.18 + Math.sin(now / 450) * 0.12;
      haloMat.opacity = pulse;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      [occGeo, lineGeo, dotGeo, mGeo].forEach((g) => g.dispose());
      [occMat, lineMat, dotMat, mMat, haloMat].forEach((m) => m.dispose());
      tex.dispose();
      renderer.dispose();
      if (el.parentNode === mount) mount.removeChild(el);
    };
  }, [markers, color, markerColor, autoRotateSpeed]);

  const zoomBy = (d: number) => {
    const s = ctrl.current;
    s.targetZoom = Math.min(MAX_Z, Math.max(MIN_Z, s.targetZoom + d));
    s.idle = 0;
  };
  const reset = () => {
    const s = ctrl.current;
    s.rotX = 0.35;
    s.rotY = -1.2;
    s.velX = s.velY = 0;
    s.targetZoom = START_Z;
    s.idle = 0;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const s = ctrl.current;
    const step = 0.12;
    let handled = true;
    if (e.key === "ArrowLeft") s.rotY -= step;
    else if (e.key === "ArrowRight") s.rotY += step;
    else if (e.key === "ArrowUp") s.rotX = Math.max(-1.2, s.rotX - step);
    else if (e.key === "ArrowDown") s.rotX = Math.min(1.2, s.rotX + step);
    else if (e.key === "+" || e.key === "=") zoomBy(-0.3);
    else if (e.key === "-" || e.key === "_") zoomBy(0.3);
    else if (e.key === "0" || e.key === "Home") reset();
    else handled = false;
    if (handled) {
      e.preventDefault();
      s.idle = 0;
    }
  };

  return (
    <div ref={wrapRef} className={cn("relative isolate aspect-square w-full max-w-[560px] text-foreground", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[12%] -z-10 rounded-full bg-[radial-gradient(circle,var(--chart-3)_0%,transparent_70%)] opacity-15 blur-2xl"
      />
      <div
        ref={mountRef}
        role="application"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-roledescription="3D globe"
        onKeyDown={onKeyDown}
        className="size-full rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      />
      <ul className="sr-only">
        {markers.map((m) => (
          <li key={m.label}>{m.label}</li>
        ))}
      </ul>
      {showControls && (
        <div className="absolute right-2 bottom-2 flex flex-col overflow-hidden rounded-xl border border-border bg-card/80 shadow-sm backdrop-blur">
          {[
            { label: "Zoom in", icon: Plus, run: () => zoomBy(-0.4) },
            { label: "Zoom out", icon: Minus, run: () => zoomBy(0.4) },
            { label: "Reset view", icon: RotateCcw, run: reset },
          ].map(({ label, icon: Icon, run }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              onClick={run}
              className="grid size-9 place-items-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset [&:not(:last-child)]:border-b [&:not(:last-child)]:border-border"
            >
              <Icon className="size-4" aria-hidden />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
