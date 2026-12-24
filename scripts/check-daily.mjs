// Format check for the researched question files. A bad file stops the deploy.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const SLOTS = ['morning', 'noon', 'evening', 'night'];
const TEXT = ['q', 'why', 'weak', 'strong', 'structure'];

export function problems(name, raw) {
  const out = [];
  if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(name)) return [`${name}: the file name must be YYYY-MM-DD.json`];
  if (raw.length > 100_000) return [`${name}: larger than 100 kB`];
  let data;
  try { data = JSON.parse(raw); } catch { return [`${name}: not valid JSON`]; }
  const slots = data?.slots;
  if (!slots || typeof slots !== 'object') return [`${name}: needs a "slots" object`];
  for (const key of Object.keys(slots)) if (!SLOTS.includes(key)) out.push(`${name}: unknown slot ${key}`);
  for (const slot of SLOTS) {
    const list = slots[slot];
    if (!Array.isArray(list) || !list.length || list.length > 6) { out.push(`${name}: ${slot} needs 1 to 6 questions`); continue; }
    list.forEach((q, i) => {
      const at = `${name}: ${slot}[${i}]`;
      if (typeof q?.q !== 'string' || !q.q.trim()) out.push(`${at} has no question`);
      if (typeof q?.strong !== 'string' || !q.strong.trim()) out.push(`${at} has no strong answer`);
      for (const k of TEXT) if (q?.[k] !== undefined && typeof q[k] !== 'string') out.push(`${at}.${k} must be text`);
      if (q?.followups !== undefined && !(Array.isArray(q.followups) && q.followups.every((x) => typeof x === 'string'))) out.push(`${at}.followups must be a list of text`);
      const s = q?.source;
      if (s === undefined) return;
      if (typeof s?.url !== 'string' || !s.url.startsWith('https://')) out.push(`${at}.source.url must start with https://`);
      if (typeof s?.title !== 'string' || typeof s?.date !== 'string') out.push(`${at}.source needs a title and a date`);
      if (!['candidate', 'guide'].includes(s?.kind)) out.push(`${at}.source.kind must be "candidate" or "guide"`);
    });
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = new URL('../public/daily/', import.meta.url);
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n !== '.gitkeep') : [];
  const found = names.flatMap((n) => problems(n, fs.readFileSync(new URL(n, dir), 'utf8')));
  for (const line of found) console.error(line);
  console.log(`${names.length} daily file(s), ${found.length} problem(s)`);
  process.exitCode = found.length ? 1 : 0;
}
