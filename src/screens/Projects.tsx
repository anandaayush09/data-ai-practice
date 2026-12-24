import { PROJECTS, readme } from '../content/projects';
import { GUIDES } from '../content/guides';
import { ROLES } from '../roles';
import { update, useStore } from '../progress';

// A search result opens one card and brings it into view.
const show = (open: boolean) => (el: HTMLDetailsElement | null) => { if (el && open) { el.open = true; el.scrollIntoView(); } };

export function Projects({ open = '' }: { open?: string }) {
  const s = useStore();
  const tick = (key: string, done: boolean) => update((x) => { x.projects[key] = { done, updated: Date.now() }; });
  return (
    <>
      <h1>Projects</h1>
      <p>Build these on your laptop. <a href="#/guides">Tool guides</a></p>
      {ROLES.filter((r) => s.settings.roles.includes(r.id)).map((r) => (
        <section key={r.id}>
          <h2>{r.name}</h2>
          {PROJECTS.filter((p) => p.role === r.id).map((p) => {
            const items = [...p.steps, ...p.done];
            const n = items.filter((_, i) => s.projects[`${p.id}-${i}`]?.done).length;
            const box = (text: string, i: number) => (
              <label className="option" key={text}>
                <input type="checkbox" checked={!!s.projects[`${p.id}-${i}`]?.done} onChange={(e) => tick(`${p.id}-${i}`, e.target.checked)} />
                <span>{text}</span>
              </label>
            );
            return (
              <details className="card" key={p.id} ref={show(p.id === open)}>
                <summary><strong>{p.title}</strong><span className="muted num"> {n} of {items.length}</span></summary>
                <p>{p.goal}</p>
                {p.data && <p>Data: <a href={p.data[1]} target="_blank" rel="noreferrer">{p.data[0]}</a>. Check its licence.</p>}
                <h3>Steps</h3>{p.steps.map(box)}
                <h3>Done when</h3>{p.done.map((t, i) => box(t, p.steps.length + i))}
                <h3>Be ready to answer</h3><ul>{p.why.map((w) => <li key={w}>{w}</li>)}</ul>
                <details><summary>README template</summary><pre><code>{readme(p)}</code></pre></details>
              </details>
            );
          })}
        </section>
      ))}
    </>
  );
}

export function Guides({ open = '' }: { open?: string }) {
  const areas = [...new Set(GUIDES.map((g) => g.area))];
  return (
    <>
      <h1>Tool guides</h1>
      <p className="muted">For what cannot run inside the app or on a phone.</p>
      {areas.map((a) => (
        <section key={a}>
          <h2>{a}</h2>
          {GUIDES.filter((g) => g.area === a).map((g) => g.what ? (
            <details className="card" key={g.id} ref={show(g.id === open)}>
              <summary><strong>{g.title}</strong></summary>
              <p>{g.what}</p>
              <dl className="apply">
                {([['Cost', g.cost], ['Setup', g.setup], ['First task', g.task], ['You should see', g.expect], ['Common errors', g.errors], ['Shut down', g.shutdown]] as const)
                  .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              {g.link && <p><a href={g.link} target="_blank" rel="noreferrer">Official docs</a> <span className="muted">checked {g.checked}</span></p>}
            </details>
          ) : <p key={g.id}>{g.title} <span className="muted">coming next</span></p>)}
        </section>
      ))}
    </>
  );
}
