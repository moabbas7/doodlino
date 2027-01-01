// Builds one small sandbox page per component into public/previews/<slug>/ (index.html, app.js, app.css).
// Run: node scripts/build-previews.mjs [slug ...]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content/components");
const OUT = path.join(ROOT, "public/previews");
const GLOBALS = ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "motion/react", "framer-motion", "clsx", "tailwind-merge", "@/lib/utils"];
const EXT = ["", ".tsx", ".ts", ".jsx", ".js", ".css", "/index.tsx", "/index.ts"];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const HEAD_SCRIPT = `(function(){var d=document.documentElement,q=new URLSearchParams(location.search);
function theme(t){d.classList.toggle("dark",t==="dark");d.classList.toggle("light",t!=="dark");d.style.colorScheme=t==="dark"?"dark":"light"}
theme(q.get("theme"));if(q.get("card"))d.setAttribute("data-card","1");
function mem(){var m={};return{getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}}
["localStorage","sessionStorage"].forEach(function(n){try{window[n].getItem("x")}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});
window.__errors=[];
addEventListener("error",function(e){if(e&&e.message&&!/ResizeObserver loop/.test(e.message)){__errors.push("error: "+e.message);d.setAttribute("data-error","1")}});
addEventListener("unhandledrejection",function(e){var r=e&&e.reason;__errors.push("rejection: "+(r&&r.message||r))});
addEventListener("message",function(e){var m=e.data;if(m&&m.type==="doodlino:theme")theme(m.theme)});
})();`;

function html(meta) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(meta.name)} preview</title>
<script>${HEAD_SCRIPT}</script>
<link rel="stylesheet" href="app.css">
<script defer src="../_vendor.js"></script>
<script defer src="app.js"></script>
</head>
<body><div id="root"></div></body>
</html>
`;
}

function resolveFile(base) {
  for (const e of EXT) { const p = base + e; if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; }
  return null;
}

const aliasPlugin = {
  name: "doodlino-preview",
  setup(build) {
    build.onResolve({ filter: /.*/ }, (args) => {
      if (GLOBALS.includes(args.path)) return { path: args.path, namespace: "vendor" };
      if (args.path.startsWith("@/components/ui/")) {
        const m = args.importer.match(/content\/components\/([^/]+)\//);
        const hit = m && resolveFile(path.join(CONTENT, m[1], "files", args.path.slice(2)));
        if (hit) return { path: hit };
        return { errors: [{ text: `Cannot find ${args.path} among this component's files` }] };
      }
      return null;
    });
    build.onLoad({ filter: /.*/, namespace: "vendor" }, (args) => ({
      contents: `module.exports = window.__V[${JSON.stringify(args.path)}];`, loader: "js",
    }));
  },
};

const common = {
  bundle: true, minify: true, format: "iife", target: "es2020", platform: "browser",
  jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent",
  loader: { ".png": "dataurl", ".jpg": "dataurl", ".svg": "dataurl", ".woff2": "dataurl" },
  legalComments: "none",
};

async function buildVendor() {
  fs.mkdirSync(path.join(OUT, "_fonts"), { recursive: true });
  await esbuild.build({ ...common, entryPoints: [path.join(ROOT, "scripts/preview/vendor.js")], outfile: path.join(OUT, "_vendor.js") });
  for (const [pkg, files] of [["geist", ["geist-latin-wght-normal", "geist-latin-ext-wght-normal"]], ["geist-mono", ["geist-mono-latin-wght-normal", "geist-mono-latin-ext-wght-normal"]]])
    for (const f of files) fs.copyFileSync(path.join(ROOT, "node_modules/@fontsource-variable", pkg, "files", f + ".woff2"), path.join(OUT, "_fonts", f + ".woff2"));
}

const baseCss = fs.readFileSync(path.join(ROOT, "scripts/preview/base.css"), "utf8");

async function buildOne(slug) {
  const dir = path.join(CONTENT, slug);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  const out = path.join(OUT, slug);
  fs.mkdirSync(out, { recursive: true });
  const usesThemes = fs.readFileSync(path.join(dir, "demo.tsx"), "utf8").includes("next-themes")
    || meta.files.some((f) => fs.readFileSync(path.join(dir, "files", f.path), "utf8").includes("next-themes"));
  const entry = usesThemes
    ? `import Demo from ${JSON.stringify(path.join(dir, "demo.tsx"))};
import { ThemeProvider } from "next-themes";
const t = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";
const W = ({ children }) => window.__V["react"].createElement(ThemeProvider, { attribute: "class", defaultTheme: t, enableSystem: false, storageKey: "preview-theme" }, children);
window.__V.mount(Demo, W);`
    : `import Demo from ${JSON.stringify(path.join(dir, "demo.tsx"))};\nwindow.__V.mount(Demo);`;
  const result = await esbuild.build({
    ...common, plugins: [aliasPlugin], write: false, outdir: out, entryNames: "app",
    stdin: { contents: entry, resolveDir: ROOT, sourcefile: `entry-${slug}.js`, loader: "js" },
  });
  let extraCss = "";
  for (const f of result.outputFiles) {
    if (f.path.endsWith(".js")) fs.writeFileSync(path.join(out, "app.js"), f.contents);
    else if (f.path.endsWith(".css")) extraCss += f.text;
  }
  const compiler = await compile(baseCss + "\n" + extraCss, { base: ROOT, from: path.join(ROOT, "scripts/preview/base.css"), onDependency() {} });
  const scanner = new Scanner({ sources: [{ base: dir, pattern: "**/*.{tsx,ts,jsx,js,css}", negated: false }] });
  const css = compiler.build(scanner.scan());
  const min = optimize(css, { minify: true });
  fs.writeFileSync(path.join(out, "app.css"), typeof min === "string" ? min : min.code);
  fs.writeFileSync(path.join(out, "index.html"), html(meta));
}

export async function buildPreviews(only) {
  const slugs = (only && only.length ? only : fs.readdirSync(CONTENT)).filter((s) => fs.existsSync(path.join(CONTENT, s, "meta.json")));
  await buildVendor();
  const failed = {};
  let i = 0;
  const worker = async () => {
    while (i < slugs.length) {
      const slug = slugs[i++];
      try { await buildOne(slug); }
      catch (e) {
        failed[slug] = (e.errors ? e.errors.map((x) => `${x.text}${x.location ? ` (${path.basename(x.location.file)}:${x.location.line})` : ""}`).join("; ") : String(e.message || e)).slice(0, 600);
        fs.rmSync(path.join(OUT, slug), { recursive: true, force: true });
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return { built: slugs.length - Object.keys(failed).length, failed };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = Date.now();
  const r = await buildPreviews(process.argv.slice(2));
  console.log(`Previews built: ${r.built}, failed: ${Object.keys(r.failed).length} (${((Date.now() - t) / 1000).toFixed(1)}s)`);
  for (const [s, e] of Object.entries(r.failed)) console.log(`  ${s}: ${e}`);
  fs.mkdirSync(path.join(ROOT, ".cache"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, ".cache/preview-build.json"), JSON.stringify(r, null, 1));
}
