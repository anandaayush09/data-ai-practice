// Keeps progress the same on every device through one file in the learner's own private GitHub repository.
// The access token is stored apart from progress, so it never reaches a backup or the synced file.
import { useSyncExternalStore } from 'react';
import { exportBackup, getState, merge, parseBackup, replaceState, subscribe } from './progress';

export const DEFAULT_REPO = 'anandaayush09/data-ai-practice-progress';
const KEY = 'data-ai-practice-sync';
const FILE = 'progress.json';
const WAIT = 60_000;

export interface Config { repo: string; token: string }
export interface Status { state: 'off' | 'syncing' | 'ok' | 'waiting' | 'error'; message: string; at?: number }

export function readSync(): Config | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return c?.token && c?.repo ? c : null;
  } catch { return null; }
}

let status: Status = { state: 'off', message: '' };
const watchers = new Set<() => void>();
const report = (next: Status) => { status = next; watchers.forEach((f) => f()); };
export const getStatus = () => status;
export const useSyncStatus = () => useSyncExternalStore((f) => (watchers.add(f), () => { watchers.delete(f); }), getStatus);

/** The same text for the same content, whatever order the keys were added in. */
const stable = (x: unknown) => JSON.stringify(x, (_, v) =>
  v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);

const encode = (text: string) => btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(''));
const decode = (data: string) => new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

const api = (cfg: Config, path: string, init: RequestInit = {}) => fetch(`https://api.github.com/repos/${cfg.repo}${path}`, {
  ...init,
  cache: 'no-store',
  headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${cfg.token}`, 'X-GitHub-Api-Version': '2022-11-28' },
});

function problem(res: Response, cfg: Config) {
  if (res.status === 401) return new Error('GitHub did not accept the token. It may have expired: make a new one and turn sync on again.');
  if (res.headers.get('x-ratelimit-remaining') === '0' || res.status === 429) return new Error('GitHub is asking to wait. It will try again later.');
  if (res.status === 403) return new Error('The token may not write here. Give it Contents: Read and write.');
  if (res.status === 404) return new Error(`The token cannot see ${cfg.repo}. Check the name, and that the token includes that repository.`);
  return new Error(`GitHub answered with an error (${res.status}). It will try again later.`);
}

async function readRemote(cfg: Config): Promise<{ text: string | null; sha?: string }> {
  const res = await api(cfg, `/contents/${FILE}`);
  if (res.status === 404) {
    const repo = await api(cfg, '');
    if (!repo.ok) throw problem(repo, cfg);
    return { text: null };
  }
  if (!res.ok) throw problem(res, cfg);
  const file = await res.json();
  if (file.encoding === 'base64') return { text: decode(file.content), sha: file.sha };
  // GitHub leaves the content out of files over 1 MB
  const blob = await api(cfg, `/git/blobs/${file.sha}`);
  if (!blob.ok) throw problem(blob, cfg);
  return { text: decode((await blob.json()).content), sha: file.sha };
}

/** What both sides held after the last successful sync. */
let sent = '';

async function once(cfg: Config) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const remote = await readRemote(cfg);
    if (readSync()?.token !== cfg.token) return; // turned off while waiting
    const theirs = remote.text === null ? null : parseBackup(remote.text);
    if (theirs) {
      const merged = merge(getState(), theirs);
      if (stable(merged) !== stable(getState())) replaceState(merged);
      if (stable(theirs) === stable(getState())) { sent = stable(theirs); return; }
    }
    const sending = stable(getState());
    const res = await api(cfg, `/contents/${FILE}`, { method: 'PUT', body: JSON.stringify({ message: 'Sync progress', content: encode(exportBackup()), sha: remote.sha }) });
    if (res.ok) { sent = sending; return; }
    // 409 or 422: the file changed since it was read, so read it again
    if (res.status !== 409 && res.status !== 422) throw problem(res, cfg);
  }
  throw new Error('The other device kept saving at the same moment. It will try again later.');
}

let running: Promise<void> | null = null;
let again = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const cancel = () => { clearTimeout(timer); timer = undefined; };

export function syncNow(): Promise<void> {
  const cfg = readSync();
  if (!cfg) { report({ state: 'off', message: '' }); return Promise.resolve(); }
  if (running) { again = true; return running; }
  cancel();
  report({ state: 'syncing', message: 'Syncing…', at: status.at });
  running = once(cfg).then(
    () => {
      if (stable(getState()) === sent) cancel();
      report({ state: 'ok', message: 'Up to date', at: Date.now() });
    },
    (e: Error) => report(e instanceof TypeError
      ? { state: 'waiting', message: 'No connection. Your changes are kept and sent when you are back online.', at: status.at }
      : { state: 'error', message: e.message, at: status.at }),
  ).finally(() => {
    running = null;
    if (again) { again = false; return syncNow(); }
  });
  return running;
}

/** Turns sync on and tries it straight away. A wrong token or repository leaves it off. */
export async function turnOn(repo: string, token: string) {
  localStorage.setItem(KEY, JSON.stringify({ repo: repo.trim(), token: token.trim() }));
  sent = '';
  await syncNow();
  if (status.state === 'error') localStorage.removeItem(KEY);
}

export function turnOff() {
  localStorage.removeItem(KEY);
  cancel();
  report({ state: 'off', message: '' });
}

/** Syncs when the app opens, a minute after a change, when it is left or returned to, and when the connection is back. */
export function startSync(doc: Document = document, win: Window = window) {
  subscribe(() => {
    if (!timer && readSync() && stable(getState()) !== sent) timer = setTimeout(syncNow, WAIT);
  });
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState !== 'hidden' || timer) syncNow();
  });
  win.addEventListener('online', () => { syncNow(); });
  return syncNow();
}
