// Publishes the site. Only run this after the owner types "publish".
//   node scripts/publish.mjs --dry-run   checks everything and shows what would go public, changes nothing
//   node scripts/publish.mjs             creates the public repo (if needed), pushes a clean copy, turns on Pages
// What goes public: the tracked project files, as ONE fresh commit (no old history),
// without ./source, the brief, the extraction script or anything else on the private list below.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SITE_URL, REPO } from "../site.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DRY = process.argv.includes("--dry-run");
const ACCOUNT = "moabbas7";
const PRIVATE = [/^source\//, /^PROMPT\.md$/, /^extract\.mjs$/, /^PROGRESS\.md$/, /^\.env/, /^\.claude\//, /^FINDER_TEST\.md$/, /^IMPORT_REPORT\.md$/, /^CHECKS\.md$/, /^LIGHTHOUSE\.md$/, /^private\//, /^scripts\/qa\//];
const SECRETS = [/gh[pousr]_[A-Za-z0-9]{30,}/, /github_pat_[A-Za-z0-9_]{30,}/, /sk-[A-Za-z0-9]{32,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[baprs]-[A-Za-z0-9-]{20,}/];
const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts }).trim();
const fail = (m) => { console.log("\nStopped: " + m); process.exit(1); };

// 1. The right GitHub account
const who = sh("gh", ["api", "user", "-q", ".login"]);
if (who !== ACCOUNT) fail(`GitHub CLI is signed in as ${who}. Run: gh auth switch -u ${ACCOUNT}`);
const [owner, name] = REPO.split("/");
console.log(`Account ${who}. Target repo ${REPO}. Address ${SITE_URL}`);

// 2. Clean working tree, so what is published is what was tested
if (sh("git", ["status", "--porcelain"])) fail("there are uncommitted changes. Commit them first.");

// 3. Personal details to look for (taken from this machine's own settings, never written into a file)
const personal = new Set();
for (const args of [["config", "--global", "user.email"], ["config", "user.email"]]) { try { const v = sh("git", args); if (v && !v.endsWith("users.noreply.github.com")) personal.add(v.toLowerCase()); } catch {} }
personal.add(os.userInfo().username.toLowerCase() === ACCOUNT ? "/users/" + ACCOUNT : os.homedir().toLowerCase());
for (const e of (process.env.PRIVATE_WORDS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)) personal.add(e);

// 4. Pick the files and scan them
const files = sh("git", ["ls-files", "-z"], { maxBuffer: 1 << 28 }).split("\0").filter(Boolean).filter((f) => !PRIVATE.some((r) => r.test(f)));
const problems = [];
let bytes = 0;
for (const f of files) {
  const p = path.join(ROOT, f);
  const st = fs.statSync(p);
  bytes += st.size;
  if (st.size > 95 * 1024 * 1024) problems.push(`${f}: larger than GitHub's 100 MB file limit`);
  if (/\.(webp|jpg|png|ico|woff2|onnx|wasm|bin)$/.test(f) || st.size > 8 * 1024 * 1024) continue;
  const text = fs.readFileSync(p, "utf8");
  for (const r of SECRETS) if (r.test(text)) problems.push(`${f}: looks like a key or token (${r.source.slice(0, 18)}...)`);
  const low = text.toLowerCase();
  for (const w of personal) if (w && low.includes(w)) problems.push(`${f}: contains a personal detail`);
}
if (files.some((f) => f.startsWith("source/"))) problems.push("./source is in the list");
// Components that are left out must not be in it, by folder, picture or name.
const heldFile = path.join(ROOT, "private/held.json");
const held = fs.existsSync(heldFile) && !JSON.parse(fs.readFileSync(heldFile, "utf8")).include ? JSON.parse(fs.readFileSync(heldFile, "utf8")).slugs : [];
for (const slug of held) {
  for (const f of files) if (f.includes("/" + slug + "/") || f.includes("/" + slug + ".") || f.includes("/" + slug + "-dark.")) problems.push(`${f}: belongs to a left-out component`);
}
for (const f of files) {
  if (!held.length || /\.(webp|jpg|png|ico|woff2|onnx|wasm|bin)$/.test(f) || fs.statSync(path.join(ROOT, f)).size > 8 * 1024 * 1024) continue;
  const text = fs.readFileSync(path.join(ROOT, f), "utf8");
  for (const slug of held) if (text.includes(slug)) problems.push(`${f}: names a left-out component`);
}
console.log(`${files.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB would go public. Private list kept back: ${PRIVATE.map((r) => r.source.replace(/[\\^$]/g, "")).join(", ")}`);
if (problems.length) { console.log("Problems:\n  " + [...new Set(problems)].slice(0, 40).join("\n  ")); fail("fix the problems above first."); }
console.log("No ./source files, keys or personal details found.");
if (DRY) { console.log("Dry run: nothing was changed."); process.exit(0); }

// 5. A clean copy with one fresh commit
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "doodlino-publish-"));
for (const f of files) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); }
const id = sh("gh", ["api", "user", "-q", ".id"]);
const git = (...a) => execFileSync("git", a, { cwd: tmp, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
git("init", "-q", "-b", "main");
git("config", "user.name", ACCOUNT);
git("config", "user.email", `${id}+${ACCOUNT}@users.noreply.github.com`);
git("add", "-A");
git("commit", "-q", "-m", "Doodlino");

// 6. Public repo, push, Pages from GitHub Actions
let exists = true;
try { sh("gh", ["repo", "view", REPO, "--json", "name"]); } catch { exists = false; }
if (!exists) sh("gh", ["repo", "create", REPO, "--public", "--description", "Doodlino: the cure for AI slop. Free animated React components.", "--homepage", SITE_URL]);
try { sh("gh", ["api", "-X", "POST", `repos/${REPO}/pages`, "-f", "build_type=workflow"]); }
catch { try { sh("gh", ["api", "-X", "PUT", `repos/${REPO}/pages`, "-f", "build_type=workflow"]); } catch (e) { console.log("Could not switch Pages on automatically: " + String(e.message).split("\n")[0]); } }
// The Pages environment must let the main branch deploy (a brand-new repo sometimes only allows "master").
try { sh("gh", ["api", "-X", "POST", `repos/${REPO}/environments/github-pages/deployment-branch-policies`, "-f", "name=main", "-f", "type=branch"]); } catch {}
git("remote", "add", "origin", `https://github.com/${REPO}.git`);
execFileSync("git", ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential", "push", "-f", "-u", "origin", "main"], { cwd: tmp, stdio: "inherit" });
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nPushed. GitHub Actions is now building the site: https://github.com/${REPO}/actions\nIt will be live at ${SITE_URL}/ in a few minutes.`);
