# Source data (copied from the old demo)

These five files are copied **unchanged** from the interactive demo's `src/data/`
(`sacred_souls_ai_features`, the Vite app on http://localhost:5173), on 2026-12-10:

- `types.ts`, `domains.ts`: shared types and the domain list
- `agents.ts`: the AI Guru, the shared layers and the specialists, with their sub-areas
- `capabilities.ts`: every capability, with its SOW refs, phase, owner, carrier and tier
- `features.ts`: the module-wise AI feature list (the "AI Guru Feature List" PDF)

Both apps show the same features. Edit the data in the old demo, run its `npm run check-data`,
then copy these files across again. `lib/samsarah/capabilities.ts` adapts them for this showcase
and hides everything marked "proposed" (not in the SOW), like the old demo's default view.
