// A tiny static file server that behaves like GitHub Pages: index.html for folders, 404.html for misses,
// an optional base path, and Access-Control-Allow-Origin on every file.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".wasm": "application/wasm", ".onnx": "application/octet-stream", ".webmanifest": "application/manifest+json" };

export function serve({ dir, port = 0, base = "", extra }) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    if (extra && extra(url, res)) return;
    let p = decodeURIComponent(url.pathname);
    if (base) {
      if (p === base) { res.writeHead(301, { Location: base + "/" }); return res.end(); }
      if (!p.startsWith(base + "/")) { res.writeHead(404); return res.end("Not found (outside base path)"); }
      p = p.slice(base.length);
    }
    let file = path.join(dir, path.normalize(p));
    if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }
    let status = 200;
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!p.endsWith("/")) { res.writeHead(301, { Location: base + p + "/" + url.search }); return res.end(); }
      file = path.join(file, "index.html");
    }
    if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
    if (!fs.existsSync(file)) { file = path.join(dir, "404.html"); status = 404; if (!fs.existsSync(file)) { res.writeHead(404); return res.end("Not found"); } }
    let body = fs.readFileSync(file);
    const gz = /\.(html|js|mjs|css|json|svg|xml|txt)$/.test(file) && /gzip/.test(req.headers["accept-encoding"] || ""); // GitHub Pages compresses these too
    if (gz) body = zlib.gzipSync(body, { level: 6 });
    res.writeHead(status, { ...(gz ? { "Content-Encoding": "gzip" } : {}), "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Access-Control-Allow-Origin": "*", "Cache-Control": "max-age=600" });
    res.end(body);
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, port: server.address().port, close: () => new Promise((r) => server.close(r)) })));
}
