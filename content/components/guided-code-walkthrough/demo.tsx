"use client";

import GuidedCodeWalkthrough from "@/components/ui/guided-code-walkthrough";

const code = `const cache = new Map();

// Fetches JSON, tries again when the network trips,
// and never asks twice for the same thing.
export async function load(url, { tries = 3 } = {}) {
  const known = cache.get(url);
  if (known) return known;

  for (let n = 1; n <= tries; n++) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 5000);
    try {
      const res = await fetch(url, { signal: stop.signal });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const data = await res.json();
      cache.set(url, data);
      return data;
    } catch (error) {
      if (n === tries) throw error;
      await wait(2 ** n * 200);
    } finally {
      clearTimeout(timer);
    }
  }
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
`;

const steps = [
  { title: "Look in the cache first", body: "If the answer is already there, no request leaves the browser.", lines: [6, 7] as [number, number] },
  { title: "Give up after five seconds", body: "A controller cancels requests that hang, so one slow server cannot hold the page.", lines: [10, 11] as [number, number] },
  { title: "Keep what worked", body: "Good answers go into the cache. Anything but a 2xx counts as a failure.", lines: [13, 17] as [number, number] },
  { title: "Wait, then try again", body: "Each pause is twice as long as the last: 0.4, then 0.8 seconds.", lines: [18, 20] as [number, number] },
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-8">
      <GuidedCodeWalkthrough file="load.js" code={code} steps={steps} />
    </div>
  );
}
