// Writes src/data/snapshot.json: the built-in fallback of real leagues and clubs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fetchAll } from '../api/_espn.js';

const data = await fetchAll();
mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../src/data/snapshot.json', import.meta.url), JSON.stringify(data));
for (const [k, v] of Object.entries(data.leagues)) console.log(k, v.clubs.length, v.clubs.slice(0, 3).map((c) => c.name).join(', '));
