// npm run preview: serves ./out the way the host will (same base path, 404 page, plain files).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "./lib/serve.mjs";
import { BASE_PATH } from "../site.config.mjs";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../out");
const port = Number(process.env.PORT || 4173);
await serve({ dir: out, port, base: BASE_PATH });
console.log(`Doodlino is running at http://127.0.0.1:${port}${BASE_PATH}/`);
