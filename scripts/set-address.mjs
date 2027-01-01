// npm run set-address https://doodlino.pages.dev [owner/repo]
import fs from "node:fs";
const [url, repo] = process.argv.slice(2);
if (!url || !/^https:\/\/[^\s]+$/.test(url)) { console.log("Give the full address, for example: npm run set-address https://doodlino.pages.dev"); process.exit(1); }
const f = new URL("../site.json", import.meta.url);
const cur = JSON.parse(fs.readFileSync(f, "utf8"));
cur.url = url.replace(/\/+$/, "");
if (repo) cur.repo = repo;
fs.writeFileSync(f, JSON.stringify(cur, null, 2) + "\n");
console.log(`Address is now ${cur.url} (repo ${cur.repo}). Build and publish again to apply it.`);
