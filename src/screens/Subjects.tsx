import { useState } from 'react';
import { CONCEPTS } from '../content';
import { SUBJECTS, subjectById } from '../content/subjects';
import { DEPTH_NAMES, LEVEL_NAMES, depthFor, levelFor } from '../roles';
import { score, update, useStore } from '../progress';
import { Search } from './Search';

export function Subjects() {
  const s = useStore();
  const { roles } = s.settings;
  const own = Object.values(s.own).filter((o) => !o.deleted);
  return (
    <>
      <h1>Subjects</h1>
      <Search>
        <p className="muted">In suggested learning order.</p>
        <ul className="list">
          {SUBJECTS.map((sub) => {
            const list = CONCEPTS.filter((c) => c.subject === sub.id);
            const done = list.reduce((a, c) => a + score(c, depthFor(c, roles), s), 0);
            const level = Math.max(...roles.map((r) => sub.level[r]));
            return (
              <li key={sub.id}><a href={`#/learn/${sub.id}`}>
                <span>{sub.title}</span>
                <span className="muted">{LEVEL_NAMES[level]}</span>
                <span className="muted num">{list.length ? `${Math.round((100 * done) / list.length)}% of ${list.length}` : 'Coming next'}</span>
              </a></li>
            );
          })}
        </ul>
        <section>
          <h2>My own concepts</h2>
          {!!own.length && <ul className="list">{own.map((o) => <li key={o.id}><a href={`#/own/${o.id}`}><span>{o.title || 'Untitled'}</span></a></li>)}</ul>}
          <div className="row"><button onClick={() => {
            const id = `own${Date.now()}`;
            update((x) => { x.own[id] = { id, title: '', notes: '', q: '', a: '', updated: Date.now() }; });
            location.hash = `#/own/${id}`;
          }}>Add a concept</button></div>
        </section>
      </Search>
    </>
  );
}

export function Subject({ id }: { id: string }) {
  const s = useStore();
  const { roles, dsType } = s.settings;
  const sub = subjectById.get(id);
  if (!sub) return <p>No such subject. <a href="#/learn">See all subjects</a></p>;
  const list = CONCEPTS.filter((c) => c.subject === id);
  return (
    <>
      <p><a href="#/learn">Subjects</a></p>
      <h1>{sub.title}</h1>
      {list.length ? (
        <ul className="list">
          {list.map((c) => (
            <li key={c.id}><a href={`#/c/${c.id}`}>
              <span>{c.title}</span>
              <span className="muted">{DEPTH_NAMES[s.overrides[c.id]?.depth ?? depthFor(c, roles)]}, {LEVEL_NAMES[s.overrides[c.id]?.level ?? levelFor(c, roles, dsType)].toLowerCase()} importance</span>
              <span className="muted num">{Math.round(100 * score(c, depthFor(c, roles), s))}%</span>
            </a></li>
          ))}
        </ul>
      ) : (
        <>
          <p>These lessons are coming next. Planned topics:</p>
          <ul>{sub.planned.map((p) => <li key={p}>{p}</li>)}</ul>
        </>
      )}
    </>
  );
}

export function OwnConcept({ id }: { id: string }) {
  const s = useStore();
  const [confirm, setConfirm] = useState(false);
  const item = s.own[id];
  if (!item || item.deleted) return <p>Removed. <a href="#/learn">Back to subjects</a></p>;
  const set = (k: 'title' | 'notes' | 'q' | 'a', v: string) => update((x) => { x.own[id][k] = v; x.own[id].updated = Date.now(); });
  return (
    <>
      <p><a href="#/learn">Subjects</a></p>
      <h1>{item.title || 'New concept'}</h1>
      <label className="field">Name<input value={item.title} onChange={(e) => set('title', e.target.value)} /></label>
      <label className="field">Notes<textarea rows={8} value={item.notes} onChange={(e) => set('notes', e.target.value)} /></label>
      <label className="field">Interview question<input value={item.q} onChange={(e) => set('q', e.target.value)} /></label>
      <label className="field">Your best answer<textarea rows={4} value={item.a} onChange={(e) => set('a', e.target.value)} /></label>
      <div className="row">
        {confirm
          ? <><button onClick={() => update((x) => { x.own[id].deleted = true; x.own[id].updated = Date.now(); })}>Yes, remove it</button><button onClick={() => setConfirm(false)}>Keep it</button></>
          : <button onClick={() => setConfirm(true)}>Remove</button>}
      </div>
    </>
  );
}
