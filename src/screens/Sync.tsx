import { useState } from 'react';
import { useStore } from '../progress';
import { DEFAULT_REPO, readSync, syncNow, turnOff, turnOn, useSyncStatus } from '../sync';

const time = (at: number) => new Date(at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function Sync() {
  useStore(); // erasing progress turns sync off, so look again after any change
  const status = useSyncStatus();
  const [repo, setRepo] = useState(DEFAULT_REPO);
  const [token, setToken] = useState('');
  const cfg = readSync();
  return (
    <section>
      <h2>Sync between your devices</h2>
      {cfg ? (
        <>
          <p>Sync is on, using your private repository <code>{cfg.repo}</code>.</p>
          <div className="row">
            <button onClick={() => syncNow()} disabled={status.state === 'syncing'}>Sync now</button>
            <button onClick={turnOff}>Turn off sync on this device</button>
          </div>
        </>
      ) : (
        <>
          <p>Progress is kept in a private GitHub repository of yours. Each device needs its own token, once.</p>
          <details>
            <summary>How to make the token</summary>
            <ol>
              <li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">GitHub’s new token page</a> and sign in.</li>
              <li>Token name: <code>study app</code> and the device, such as <code>study app phone</code>.</li>
              <li>Expiration: choose how long it should last. When it ends, make a new one.</li>
              <li>Repository access: <strong>Only select repositories</strong>, then <code>{DEFAULT_REPO.split('/')[1]}</code>.</li>
              <li>Permissions, under Repositories: set <strong>Contents</strong> to <strong>Read and write</strong>. Use Add permissions if Contents is not listed.</li>
              <li>Press <strong>Generate token</strong>, copy it, and paste it below.</li>
            </ol>
            <p className="muted">The token can reach only that one repository. It stays in this browser. If you lose a device, delete its token on GitHub.</p>
          </details>
          <form onSubmit={async (e) => { e.preventDefault(); await turnOn(repo, token); if (readSync()) setToken(''); }}>
            <label className="field">Repository
              <input value={repo} onChange={(e) => setRepo(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
            </label>
            <label className="field">Token for this device
              <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" />
            </label>
            <div className="row"><button className="primary" disabled={!repo.trim() || !token.trim() || status.state === 'syncing'}>Turn on sync</button></div>
          </form>
        </>
      )}
      <p role="status" className={status.state === 'error' ? 'result fail' : 'muted'}>
        {status.message}{cfg && status.at ? ` Last synced ${time(status.at)}.` : ''}
      </p>
    </section>
  );
}
