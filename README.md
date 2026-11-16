# Terzo Tempo

A football life simulator for the phone. Start at sixteen, pick your clubs, negotiate contracts, survive the dressing room, the money and the nights out, then live the forty years after the final whistle.

- **Real world, live:** 20 leagues and about 420 clubs come from ESPN's public JSON feed (`/api/live`, cached 3 hours). A snapshot in `src/data/snapshot.json` is the fallback. Refresh it with `node scripts/snapshot.mjs`.
- **Engine:** `src/game/` (pure TypeScript, seeded, state is plain JSON). `engine.ts` is the season flow, `events.ts` the career events, `post.ts` the second careers.
- **Leaderboard:** `/api/leaderboard` stores the top 200 lives in one Vercel Blob file.
- **Balance check:** `npx tsx scripts/sim.ts 300` plays 300 random lives headlessly and prints the distribution.

```bash
npm install
npm run dev
```

- **Eras:** pick a birth year from 1960 to 2010. `src/game/history.ts` holds the real world of 1976–2025 (club strength, legends, managers, presidents, Ballon d'Or and trophy winners, money by era, real market years), written from memory and approximate. From 2026 live squads take over (`scripts/people.mjs`).
- **AI biographer:** `/api/story` writes one chapter per season and a life story at the end. Set `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL` to any OpenAI-compatible endpoint (for example a FreeLLMAPI router); without them it uses a keyless public endpoint.

Real players, managers and presidents appear in footballing roles only. Friends, partners and anyone involved in the vice and crime storylines are fictional. Club and competition names are used only to identify them; the game is not affiliated with or endorsed by any club, league or data provider. Mature themes.
