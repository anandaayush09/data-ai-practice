import { useState } from 'react';
import { update, useStore, type Story } from '../progress';

const THEMES = ['Ownership', 'Failure', 'Conflict', 'Learning fast', 'Teamwork', 'Hard problem'];

function Form({ story }: { story: Story }) {
  const [confirm, setConfirm] = useState(false);
  const set = (patch: Partial<Story>) => update((x) => { x.stories[story.id] = { ...x.stories[story.id], ...patch, updated: Date.now() }; });
  return (
    <section className="exercise">
      <label className="field">Title<input value={story.title} onChange={(e) => set({ title: e.target.value })} /></label>
      <fieldset><legend>Questions it can answer</legend>
        <div className="chips">{THEMES.map((t) => (
          <label className="chip" key={t}>
            <input type="checkbox" checked={story.themes.includes(t)} onChange={(e) => set({ themes: e.target.checked ? [...story.themes, t] : story.themes.filter((x) => x !== t) })} />
            <span>{t}</span>
          </label>
        ))}</div>
      </fieldset>
      <label className="field">Situation: what was happening<textarea rows={3} value={story.situation} onChange={(e) => set({ situation: e.target.value })} /></label>
      <label className="field">Action: what you did<textarea rows={4} value={story.action} onChange={(e) => set({ action: e.target.value })} /></label>
      <label className="field">Result: what changed, with a number if you have one<textarea rows={2} value={story.result} onChange={(e) => set({ result: e.target.value })} /></label>
      <div className="row">
        {confirm
          ? <><button onClick={() => set({ deleted: true })}>Yes, remove this story</button><button onClick={() => setConfirm(false)}>Keep it</button></>
          : <button onClick={() => setConfirm(true)}>Remove</button>}
      </div>
    </section>
  );
}

export function Stories() {
  const s = useStore();
  const list = Object.values(s.stories).filter((x) => !x.deleted).sort((a, b) => a.id.localeCompare(b.id));
  const covered = new Set(list.flatMap((x) => x.themes));
  return (
    <>
      <h1>Story bank</h1>
      <p>Write only what really happened. These stay on this device.</p>
      <p className="muted">Still to cover: {THEMES.filter((t) => !covered.has(t)).join(', ') || 'nothing'}.</p>
      <div className="row"><button className="primary" onClick={() => {
        const id = `s${Date.now()}`;
        update((x) => { x.stories[id] = { id, title: '', themes: [], situation: '', action: '', result: '', updated: Date.now() }; });
      }}>Add a story</button></div>
      {list.map((x) => <Form key={x.id} story={x} />)}
    </>
  );
}
