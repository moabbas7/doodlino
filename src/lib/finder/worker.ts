// The small free model, in its own thread so typing never stutters.
// scripts/build-finder.mjs bundles this file to public/data/finder-worker.js. It is started only after someone
// opens or focuses the chat, and it loads everything from this site's own /model/ folder: no other server is called.
// What people type arrives here in memory, is turned into numbers and is forgotten. Nothing is stored or sent.
import { env, pipeline } from "@huggingface/transformers";

type Ask = { type: "load"; model: string; dtype: string } | { type: "embed"; id: number; text: string };
type Extract = (text: string, options: { pooling: "mean"; normalize: boolean }) => Promise<{ data: Float32Array | number[] }>;

const scope = self as unknown as { postMessage(message: unknown, transfer?: Transferable[]): void; location: { href: string }; onmessage: ((e: MessageEvent<Ask>) => void) | null };
const MODEL_URL = new URL("../model/", scope.location.href).href; // this file lives in <site>/data/

let extract: Promise<Extract> | null = null;

function load(model: string, dtype: string): Promise<Extract> {
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = new URL(MODEL_URL).pathname; // a path on this site ("/base/model/"): the library only treats non-URL paths as local files
  env.useBrowserCache = false; // the browser's normal file cache is enough
  env.useWasmCache = false;
  const wasm = env.backends.onnx.wasm!;
  wasm.wasmPaths = { mjs: MODEL_URL + "ort/ort-wasm-simd-threaded.mjs", wasm: MODEL_URL + "ort/ort-wasm-simd-threaded.wasm" };
  wasm.numThreads = 1; // more threads need special server headers that static hosting does not send
  wasm.proxy = false;
  return pipeline("feature-extraction", model, { dtype: dtype as "q8", device: "wasm" }) as unknown as Promise<Extract>;
}

scope.onmessage = async (e) => {
  const msg = e.data;
  if (msg.type === "load") {
    const started = performance.now();
    try {
      extract ||= load(msg.model, msg.dtype);
      const run = await extract;
      await run("warm up", { pooling: "mean", normalize: true });
      scope.postMessage({ type: "ready", ms: Math.round(performance.now() - started) });
    } catch (err) {
      extract = null;
      scope.postMessage({ type: "failed", why: String((err as Error)?.message || err) });
    }
  } else if (msg.type === "embed") {
    try {
      if (!extract) throw new Error("not loaded");
      const out = await (await extract)(msg.text, { pooling: "mean", normalize: true });
      const vec = Float32Array.from(out.data);
      scope.postMessage({ type: "vec", id: msg.id, vec }, [vec.buffer]);
    } catch {
      scope.postMessage({ type: "vec", id: msg.id, vec: null });
    }
  }
};
