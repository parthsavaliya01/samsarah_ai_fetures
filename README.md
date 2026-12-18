# Samsarah — AI Guru capability map (showcase)

A standalone, static copy of the Samsarah capability map pages: the team, every agent's map,
the agent harness, how the guardrails and the Scripture agent answer, all capabilities, and "A day with the AI Guru". No database, no login, no secrets.

Source of truth: the `optifyn-athena` repo (`app/samsarah`, `components/samsarah`, `lib/samsarah`).
Copy changes across from there, then redeploy.

**Data (2026-12-10).** The agents, capabilities and AI feature list come from the interactive demo
(`sacred_souls_ai_features`, `src/data/`), copied unchanged into `lib/samsarah/source/`, so both apps
show the same features (189 SOW capabilities, 41 AI). Proposed items (not in the SOW) are hidden, like
the demo's default view. See `lib/samsarah/source/README.md` for how to keep them in step.

## Run locally
    npm install
    npm run dev          # http://localhost:3000/samsarah/capability-map
    npm run build        # static site in out/
    npm start            # serve out/ locally to check the production build

## Deploy to Vercel (from GitHub, recommended)
1. Push this repo to GitHub.
2. On vercel.com: **Add New… → Project → Import** the GitHub repo.
3. Leave every setting as detected (Framework: Next.js, Root Directory: `./`) and click **Deploy**.
   No environment variables are needed.

Every push to `main` then redeploys to production; pushes to other branches get preview URLs.

### Or from the command line
    npx vercel login     # once; opens the browser
    npx vercel --prod    # first time: pick your account, name the project

## How it is served
`next build` writes a static site to `out/` (`output: "export"` in `next.config.ts`), and Vercel serves
those files: no server functions, no database. `vercel.json` redirects `/` to the capability map and
marks every page `noindex` so search engines skip it. Node 20.9 or newer is required (`engines` in
`package.json`).
