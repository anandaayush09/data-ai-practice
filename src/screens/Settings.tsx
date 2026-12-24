import { useState } from 'react';
import type { Role } from '../content/schema';
import { DS_TYPES, ROLES } from '../roles';
import { exportBackup, importBackup, resetAll, today, update, useStore, type State } from '../progress';
import { pyBase } from '../runtime/client';
import { Sync } from './Sync';

export const askLink = (url: string, id: string) => (url ? `${url.split('#')[0]}#ask-${id}` : '#/settings');

export const RUNTIME_CACHE = 'python-runtime-v1';

async function offline(report: (s: string) => void) {
  const base = pyBase();
  const lock = await (await fetch(`${base}pyodide-lock.json`)).json();
  const files = ['pyodide-lock.json', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide.mjs',
    ...Object.values(lock.packages as Record<string, { file_name: string }>).map((p) => p.file_name)];
  const cache = await caches.open(RUNTIME_CACHE);
  let done = 0;
  let bytes = 0;
  for (const f of files) {
    const url = base + f;
    let res = await cache.match(url);
    if (!res) {
      res = await fetch(url);
      if (!res.ok) throw new Error(`Could not download ${f}`);
      await cache.put(url, res.clone());
    }
    bytes += (await res.blob()).size;
    report(`Saved ${++done} of ${files.length} files, ${(bytes / 1e6).toFixed(0)} MB`);
  }
  report(`Python is ready offline: ${(bytes / 1e6).toFixed(0)} MB.`);
}

export function Settings() {
  const s = useStore();
  const [note, setNote] = useState('');
  const [download, setDownload] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [link, setLink] = useState(s.settings.companionUrl);
  const linkOk = !link.trim() || link.trim().startsWith('https://claude.ai/');
  const set = (patch: Partial<State['settings']>) => update((x) => { x.settings = { ...x.settings, ...patch, updated: Date.now() }; });
  const toggle = (r: Role, on: boolean) => {
    const roles = on ? [...s.settings.roles, r] : s.settings.roles.filter((x) => x !== r);
    if (roles.length) set({ roles });
  };

  return (
    <>
      <h1>Settings</h1>
      <fieldset>
        <legend>Roles you are preparing for</legend>
        {ROLES.map((r) => (
          <label className="option" key={r.id}>
            <input type="checkbox" checked={s.settings.roles.includes(r.id)} onChange={(e) => toggle(r.id, e.target.checked)} />
            <span><strong>{r.name}</strong><span className="muted"> {r.question}</span></span>
          </label>
        ))}
      </fieldset>
      {s.settings.roles.includes('ds') && (
        <label className="field">Kind of Data Scientist role
          <select value={s.settings.dsType} onChange={(e) => set({ dsType: e.target.value })}>
            <option value="">All kinds</option>
            {Object.entries(DS_TYPES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
      )}
      <label className="field">Appearance
        <select value={s.settings.theme} onChange={(e) => set({ theme: e.target.value as State['settings']['theme'] })}>
          <option value="auto">Same as device</option><option value="light">Light</option><option value="dark">Dark</option>
        </select>
      </label>
      <label className="field">Link to your private Ask page
        <input type="url" name="ask-page" autoComplete="off" spellCheck={false} value={link} placeholder="https://claude.ai/…" aria-invalid={!linkOk}
          onChange={(e) => { setLink(e.target.value); const v = e.target.value.trim(); if (!v || v.startsWith('https://claude.ai/')) set({ companionUrl: v }); }} />
      </label>
      <p className="muted" role="status">{linkOk ? 'Kept on this device, and in your progress file if sync is on. Only claude.ai links are accepted.' : 'Not saved: the link needs to start with https://claude.ai/'}</p>

      <h2>Offline</h2>
      <p>The lessons and SQL work offline already. Download Python once to run code without a connection (about 90 MB).</p>
      <div className="row"><button onClick={() => offline(setDownload).catch((e) => setDownload((e as Error).message))}>Download Python for offline</button></div>
      <p role="status">{download}</p>

      <Sync />

      <h2>Backup</h2>
      <p>A file copy of your progress. It works without sync.</p>
      <div className="row">
        <a className="button" download={`study-backup-${today()}.json`} href={`data:application/json;charset=utf-8,${encodeURIComponent(exportBackup())}`}>Export backup</a>
        <label className="button">Import backup
          <input className="visually-hidden" type="file" accept="application/json,.json" onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try { importBackup(await file.text()); setNote('Backup merged. Newer work was kept.'); } catch (err) { setNote((err as Error).message); }
          }} />
        </label>
      </div>
      <p role="status">{note}</p>
      <div className="row">
        {confirm
          ? <><button onClick={() => { resetAll(); setConfirm(false); setNote('All progress on this device was erased, and sync was turned off here.'); }}>Yes, erase everything here</button><button onClick={() => setConfirm(false)}>Cancel</button></>
          : <button onClick={() => setConfirm(true)}>Erase progress on this device</button>}
      </div>
    </>
  );
}
