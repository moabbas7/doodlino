# Doodlino

The cure for AI slop.

Doodlino is a free library of animated React and Tailwind CSS components. Every component has a live preview, its full code and a ready prompt for AI editors. A small chat finder helps you find one by describing what you are making. No account, no server, no paid services.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run preview    # serves ./out the way the host does
npm run publish:site   # builds, checks and puts the site live
```

## How it is put together

| Part | Where |
|---|---|
| Components (source, demo, details) | `content/components/<slug>/` |
| Test results (which components run) | `content/status.json` |
| Still pictures and share pictures | `public/stills/`, `public/og/` |
| Live previews (built on every build, one sandboxed page each) | `scripts/build-previews.mjs` -> `public/previews/` |
| Site data, copy prompts, sitemap | `scripts/build-data.mjs` |
| Chat finder tags and index | `scripts/build-finder.mjs`, `src/lib/finder/` |
| Pages | `src/app/` |
| The site's address (one setting) | `site.json` |
| Outside links (Buy me a coffee) | `src/config/links.mjs` |

## Move the site to another address

```bash
npm run set-address https://doodlino.pages.dev
```

Then build and publish again. Nothing else needs to change.

## Add components

Components are imported from a local `./source` folder that is never published.
`npm run import` adds new ones, tests each in a real browser, takes its pictures and writes a report. Running it again never breaks what is already there. A component that does not run is hidden from the site.

## Hosting

Cloudflare Pages, at https://doodlino.pages.dev. One command builds the site, checks the free limits (no file over 25 MiB, no more than 20,000 files), checks that nothing private is in it, and uploads it:

```bash
npm run publish:site
```

The old GitHub Pages address only forwards: `.github/workflows/pages.yml` publishes a page for every address that sends the visitor to the same page at the new one.
