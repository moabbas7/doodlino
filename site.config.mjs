// The site's address lives in site.json and nowhere else.
// Move the site with one command: npm run set-address https://doodlino.pages.dev
// (SITE_URL in the environment wins, which is handy for a local test at "/".)
import fs from "node:fs";
const file = JSON.parse(fs.readFileSync(new URL("./site.json", import.meta.url), "utf8"));
const url = (process.env.SITE_URL || file.url).replace(/\/+$/, "");
export const SITE_URL = url;
export const BASE_PATH = new URL(url).pathname.replace(/\/+$/, "");
export const REPO = file.repo;
