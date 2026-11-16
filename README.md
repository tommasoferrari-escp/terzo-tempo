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

All people in the game are fictional. Club and competition names are used only to identify them; the game is not affiliated with or endorsed by any club, league or data provider. Mature themes.
