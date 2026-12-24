import { beforeEach, describe, expect, it, vi } from 'vitest';

// a stand-in for the one file in the private repository
function github() {
  const repo = { file: null as null | { sha: string; text: string }, version: 0, fail: 0 as number, offline: false, big: false, beforePut: null as null | (() => void), puts: [] as string[] };
  const answer = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });
  const b64 = (t: string) => Buffer.from(t, 'utf8').toString('base64');
  repo.fail = 0;
  vi.stubGlobal('fetch', async (url: string, init: RequestInit & { headers: Record<string, string> }) => {
    if (repo.offline) throw new TypeError('Failed to fetch');
    if (repo.fail) return answer(repo.fail);
    if (init.headers.Authorization !== 'Bearer secret-token') return answer(401);
    const path = url.replace('https://api.github.com/repos/me/progress', '');
    if (path === '') return answer(200);
    if (path.startsWith('/git/blobs/')) return answer(200, { content: b64(repo.file!.text), encoding: 'base64' });
    if (init.method === 'PUT') {
      repo.beforePut?.();
      repo.beforePut = null;
      const body = JSON.parse(init.body as string);
      if (body.sha !== repo.file?.sha) return answer(409);
      repo.file = { sha: `v${++repo.version}`, text: Buffer.from(body.content, 'base64').toString('utf8') };
      repo.puts.push(repo.file.text);
      return answer(200);
    }
    if (!repo.file) return answer(404);
    return answer(200, repo.big ? { sha: repo.file.sha, content: '', encoding: 'none' } : { sha: repo.file.sha, content: b64(repo.file.text), encoding: 'base64' });
  });
  return repo;
}

/** A device has its own storage and its own copy of the app. */
async function device() {
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
  const use = () => vi.stubGlobal('localStorage', storage);
  use();
  vi.resetModules();
  const progress = await import('../src/progress');
  const sync = await import('../src/sync');
  return { use, store, progress, sync };
}
const on = async (d: Awaited<ReturnType<typeof device>>, token = 'secret-token') => { d.use(); await d.sync.turnOn('me/progress', token); };
const run = async (d: Awaited<ReturnType<typeof device>>) => { d.use(); await d.sync.syncNow(); };
const story = (id: string, title: string, updated: number) => ({ id, title, themes: [], situation: '', action: '', result: '', updated });
const titles = (d: Awaited<ReturnType<typeof device>>) => Object.values(d.progress.getState().stories).map((s) => s.title).sort();

describe('sync', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('brings two devices with different changes to the same state', async () => {
    const repo = github();
    const laptop = await device();
    laptop.progress.update((s) => { s.stories.a = story('a', 'from the laptop ₹', 10); s.stories.c = story('c', 'old title', 10); });
    await on(laptop);
    const phone = await device();
    phone.progress.update((s) => { s.stories.b = story('b', 'from the phone', 20); s.stories.c = story('c', 'new title', 30); });
    await on(phone);
    await run(laptop);
    expect(titles(laptop)).toEqual(['from the laptop ₹', 'from the phone', 'new title']);
    expect(titles(phone)).toEqual(titles(laptop));
    const before = repo.puts.length;
    await run(laptop);
    await run(phone);
    expect(repo.puts.length, 'nothing is written when nothing changed').toBe(before);
    expect(phone.sync.getStatus().state).toBe('ok');
  });

  it('keeps both when the other device saves at the same moment', async () => {
    const repo = github();
    const laptop = await device();
    await on(laptop);
    laptop.progress.update((s) => { s.stories.a = story('a', 'laptop', 10); });
    repo.beforePut = () => {
      const other = JSON.parse(repo.file!.text);
      other.stories.b = story('b', 'phone', 20);
      repo.file = { sha: 'moved', text: JSON.stringify(other) };
    };
    await run(laptop);
    expect(titles(laptop)).toEqual(['laptop', 'phone']);
    expect(Object.keys(JSON.parse(repo.file!.text).stories).sort()).toEqual(['a', 'b']);
  });

  it('loses nothing with no connection, a refused token or a server error', async () => {
    const repo = github();
    const laptop = await device();
    await on(laptop);
    laptop.progress.update((s) => { s.stories.a = story('a', 'kept', 10); });
    repo.offline = true;
    await run(laptop);
    expect(laptop.sync.getStatus().state).toBe('waiting');
    repo.offline = false;
    for (const code of [401, 403, 500]) {
      repo.fail = code;
      await run(laptop);
      expect(laptop.sync.getStatus().state).toBe('error');
      expect(titles(laptop)).toEqual(['kept']);
    }
    repo.fail = 0;
    await run(laptop);
    expect(JSON.parse(repo.file!.text).stories.a.title).toBe('kept');
  });

  it('stays off when the token is wrong', async () => {
    github();
    const laptop = await device();
    await on(laptop, 'wrong');
    expect(laptop.sync.readSync()).toBeNull();
    expect(laptop.sync.getStatus().message).toContain('token');
  });

  it('never writes the token to the backup or the synced file', async () => {
    const repo = github();
    const laptop = await device();
    await on(laptop);
    expect(repo.puts.length).toBeGreaterThan(0);
    expect(repo.puts.join('')).not.toContain('secret-token');
    expect(laptop.progress.exportBackup()).not.toContain('secret-token');
  });

  it('does not overwrite a file it cannot read', async () => {
    const repo = github();
    repo.file = { sha: 'v0', text: 'not a backup' };
    const laptop = await device();
    await on(laptop);
    expect(repo.puts).toEqual([]);
  });

  it('reads a file too large for the simple request', async () => {
    const repo = github();
    const laptop = await device();
    laptop.progress.update((s) => { s.stories.a = story('a', 'big', 10); });
    await on(laptop);
    repo.big = true;
    const phone = await device();
    await on(phone);
    expect(titles(phone)).toEqual(['big']);
  });

  it('turns off when progress is erased, so the other device keeps its work', async () => {
    const repo = github();
    const laptop = await device();
    laptop.progress.update((s) => { s.stories.a = story('a', 'keep me', 10); });
    await on(laptop);
    laptop.use();
    laptop.progress.resetAll();
    expect(laptop.sync.readSync()).toBeNull();
    await run(laptop);
    expect(JSON.parse(repo.file!.text).stories.a.title).toBe('keep me');
    expect(titles(laptop)).toEqual([]);
  });

  it('syncs when the app is left with a change waiting', async () => {
    const repo = github();
    const laptop = await device();
    await on(laptop);
    const handlers: (() => void)[] = [];
    const doc = { visibilityState: 'visible', addEventListener: (_: string, f: () => void) => handlers.push(f) };
    await laptop.sync.startSync(doc as never, { addEventListener() {} } as never);
    laptop.progress.update((s) => { s.stories.a = story('a', 'typed just now', 10); });
    doc.visibilityState = 'hidden';
    handlers[0]();
    await laptop.sync.syncNow();
    expect(repo.file!.text).toContain('typed just now');
  });
});
