# Samsarah — AI Guru capability map (showcase)

A standalone, static copy of the Samsarah capability map pages: the team, every agent's map,
the agent harness, all capabilities, and "A day with the AI Guru". No database, no login, no secrets.

Source of truth: the `optifyn-athena` repo (`app/samsarah`, `components/samsarah`, `lib/samsarah`).
Copy changes across from there, then redeploy.

**Data (2026-12-10).** The agents, capabilities and AI feature list come from the interactive demo
(`sacred_souls_ai_features`, `src/data/`), copied unchanged into `lib/samsarah/source/`, so both apps
show the same features (189 SOW capabilities, 41 AI). Proposed items (not in the SOW) are hidden, like
the demo's default view. See `lib/samsarah/source/README.md` for how to keep them in step.

## Run locally
    npm install
    npm run dev          # http://localhost:3000/samsarah/capability-map

## Deploy to Vercel
    npx vercel login     # once; opens the browser
    npx vercel --prod    # first time: pick your account, name the project

`next build` writes a static site to `out/`; Vercel serves it. "/" redirects to the map,
and every page is marked noindex so search engines skip it.
