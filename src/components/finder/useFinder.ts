"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/site";
import { useReducedMotion } from "@/lib/theme";
import type { Pose } from "@/components/doodlino/Doodlino";
import type { Answer, Finder, FinderData, State } from "@/lib/finder";

export type Message = { id: number; from: "you" | "doodlino"; text: string; answer?: Answer };
type FromWorker = { type: "ready"; ms: number } | { type: "failed"; why: string } | { type: "vec"; id: number; vec: Float32Array | null };

const MODEL_LOAD_LIMIT = 60_000; // give up on the model after a minute and stay on tags
const EMBED_LIMIT = 450; // never make someone wait on the model: past this, the tags answer alone
const SORRY = "I can't reach my list of components right now. Try again in a moment.";

/**
 * One conversation with Doodlino. Everything lives in memory: nothing typed here is stored, logged or sent anywhere.
 * The data and the model are fetched from this site only, and only after warm() is called (first focus or open).
 */
export function useFinder() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [pose, setPose] = useState<Pose>("hello");
  const [busy, setBusy] = useState(false);
  const reduced = useReducedMotion();

  const engine = useRef<Promise<Finder> | null>(null);
  const state = useRef<State>({ intent: null, shown: [], seen: [] });
  const worker = useRef<Worker | null>(null);
  const modelReady = useRef(false);
  const waiting = useRef(new Map<number, (vec: Float32Array | null) => void>());
  const nextId = useRef(1);
  const alive = useRef(true);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const stopWorker = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
    modelReady.current = false;
    waiting.current.forEach((done) => done(null));
    waiting.current.clear();
  }, []);

  const startWorker = useCallback((model: NonNullable<FinderData["model"]>) => {
    if (worker.current || typeof Worker === "undefined") return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; // data saver: the tags are enough
    try {
      const w = new Worker(asset("/data/finder-worker.js"), { type: "module" });
      worker.current = w;
      const limit = setTimeout(() => { if (!modelReady.current) stopWorker(); }, MODEL_LOAD_LIMIT);
      w.onmessage = (e: MessageEvent<FromWorker>) => {
        const msg = e.data;
        if (msg.type === "ready") { modelReady.current = true; clearTimeout(limit); }
        else if (msg.type === "failed") { clearTimeout(limit); stopWorker(); }
        else if (msg.type === "vec") { waiting.current.get(msg.id)?.(msg.vec); waiting.current.delete(msg.id); }
      };
      w.onerror = () => { clearTimeout(limit); stopWorker(); };
      w.postMessage({ type: "load", model: model.id, dtype: model.dtype });
    } catch { stopWorker(); }
  }, [stopWorker]);

  /** Fetches the search data and starts the model. Safe to call many times. */
  const warm = useCallback((): Promise<Finder> => {
    if (!engine.current) {
      const loading = Promise.all([
        import("@/lib/finder"),
        fetch(asset("/data/finder.json")).then((r) => { if (!r.ok) throw new Error("finder data missing"); return r.json() as Promise<FinderData>; }),
      ]).then(([lib, data]) => {
        const finder = lib.createFinder(data);
        if (data.model && finder.hasVectors && alive.current) startWorker(data.model);
        return finder;
      });
      loading.catch(() => { if (engine.current === loading) engine.current = null; }); // let the next try fetch again
      engine.current = loading;
    }
    return engine.current;
  }, [startWorker]);

  const embed = useCallback((text: string): Promise<Float32Array | null> => {
    const w = worker.current;
    if (!w || !modelReady.current) return Promise.resolve(null);
    return new Promise((resolve) => {
      const id = nextId.current++;
      const timer = setTimeout(() => { waiting.current.delete(id); resolve(null); }, EMBED_LIMIT);
      waiting.current.set(id, (vec) => { clearTimeout(timer); resolve(vec); });
      w.postMessage({ type: "embed", id, text });
    });
  }, []);

  const send = useCallback((raw: string) => {
    const text = raw.trim().slice(0, 300);
    if (!text) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "you", text }]);
    setBusy(true);
    setPose("thinking");
    // One request at a time, in the order they were typed.
    queue.current = queue.current.then(async () => {
      const started = performance.now();
      let reply: Message;
      try {
        const finder = await warm();
        const vec = await embed(text);
        const theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
        const out = finder.ask(text, state.current, { vec, theme });
        state.current = out.state;
        reply = { id: nextId.current++, from: "doodlino", text: out.answer.text, answer: out.answer };
      } catch {
        reply = { id: nextId.current++, from: "doodlino", text: SORRY };
      }
      // Long enough to see Doodlino think, short enough to stay well under a second.
      const pause = reduced ? 0 : Math.max(0, 260 - (performance.now() - started));
      if (pause) await new Promise((r) => setTimeout(r, pause));
      if (!alive.current) return;
      setMessages((m) => [...m, reply]);
      setPose(reply.answer ? reply.answer.pose : "none");
      setBusy(false);
    });
  }, [warm, embed, reduced]);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stopWorker(); };
  }, [stopWorker]);

  return { messages, pose, busy, send, warm };
}
