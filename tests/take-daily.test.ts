import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from 'vitest';
// @ts-expect-error plain script without types
import { take } from '../scripts/take-daily.mjs';

const q = { q: 'What is a join?', strong: 'It combines rows.' };
const good = JSON.stringify({ slots: { morning: [q], noon: [q], evening: [q], night: [q] } });

test('takes only recent, well-formed question files from the task branch', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'take-'));
  const git = (...a: string[]) => execFileSync('git', a, { cwd, stdio: 'pipe' });
  const write = (f: string, s: string) => { fs.mkdirSync(path.dirname(path.join(cwd, f)), { recursive: true }); fs.writeFileSync(path.join(cwd, f), s); };
  git('init', '-b', 'main');
  git('config', 'user.name', 't'); git('config', 'user.email', 't@example.com'); git('config', 'core.autocrlf', 'false');
  write('app.js', 'original');
  git('add', '.'); git('commit', '-m', 'start');
  git('checkout', '-b', 'task');
  write('public/daily/2026-12-24.json', good);
  write('public/daily/2026-12-23.json', '{"slots":{}}');
  write('public/daily/2026-01-01.json', good);
  write('public/daily/notes.json', good);
  write('app.js', 'changed by the task');
  git('add', '.'); git('commit', '-m', 'task');
  git('checkout', 'main');

  const result = take(cwd, 'task', Date.parse('2026-12-24T01:00:00Z'));
  expect(result.taken).toEqual(['public/daily/2026-12-24.json']);
  expect(result.rejected.length).toBeGreaterThan(0);
  expect(fs.readFileSync(path.join(cwd, 'app.js'), 'utf8')).toBe('original');
  expect(fs.readdirSync(path.join(cwd, 'public/daily'))).toEqual(['2026-12-24.json']);
  fs.rmSync(cwd, { recursive: true, force: true });
});
