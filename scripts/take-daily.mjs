// Brings the daily task's question files into this checkout.
// Only public/daily/<date>.json files that pass the format check are taken; nothing else on that branch is used.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { problems } from './check-daily.mjs';

const DAY = 86400000;

export function take(cwd, ref, now = Date.now()) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 10_000_000, stdio: ['ignore', 'pipe', 'pipe'] });
  const taken = [];
  const rejected = [];
  for (const line of git('ls-tree', '-r', ref, '--', 'public/daily').split('\n')) {
    const [meta, file] = line.split('\t');
    const date = /^public\/daily\/(\d{4}-\d{2}-\d{2})\.json$/.exec(file ?? '')?.[1];
    // ordinary files only, and only recent days, so an old branch cannot rewrite history
    if (!date || !meta.startsWith('100644 ') || Math.abs(now - Date.parse(`${date}T00:00:00Z`)) > 3 * DAY) continue;
    const raw = git('show', `${ref}:${file}`);
    const target = path.join(cwd, file);
    if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === raw) continue;
    const found = problems(path.basename(file), raw);
    if (found.length) { rejected.push(...found); continue; }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, raw);
    taken.push(file);
  }
  return { taken, rejected };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const branch = 'claude/daily';
  try {
    execFileSync('git', ['fetch', '--depth=1', 'origin', branch], { stdio: 'ignore' });
  } catch {
    console.log(`no ${branch} branch yet`);
    process.exit(0);
  }
  const { taken, rejected } = take(process.cwd(), 'FETCH_HEAD');
  for (const line of rejected) console.error(line);
  console.log(`taken: ${taken.join(', ') || 'nothing new'}`);
  process.exitCode = rejected.length ? 1 : 0;
}
