import { useEffect, useState } from 'react';
import { loadDaily, SLOTS, type Question, type Slot } from '../daily';
import { today, update, useStore } from '../progress';
import { draftOf, saveDraft } from '../components/Exercise';
import { inline, Md } from '../components/Md';
import { Speak } from '../components/Speak';

function Item({ q, k }: { q: Question; k: string }) {
  const s = useStore();
  const [text, setText] = useState(() => draftOf(k, ''));
  const [open, setOpen] = useState(false);
  const rated = s.rounds[k];
  const rate = (ok: boolean) => update((x) => { x.rounds[k] = { ok, q: q.q, updated: Date.now() }; });
  return (
    <section className="exercise">
      <h2 className="question">{inline(q.q)}</h2>
      {q.why && <p className="muted">Why it is asked: {q.why}</p>}
      <textarea aria-label={`Your answer: ${q.q}`} rows={4} value={text} onChange={(e) => { setText(e.target.value); saveDraft(k, e.target.value); }} />
      <Speak question={q.q} />
      <div className="row"><button onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide answers' : 'Compare'}</button></div>
      {open && (
        <>
          {q.weak && (<><h3>A weak answer</h3><Md text={q.weak} /></>)}
          <h3>A strong answer</h3><div className="model"><Md text={q.strong} /></div>
          {q.structure && (<><h3>Structure to remember</h3><Md text={q.structure} /></>)}
          {!!q.followups?.length && (<><h3>Likely follow-ups</h3><ul>{q.followups.map((f) => <li key={f}>{f}</li>)}</ul></>)}
          {q.source && <p className="muted">{q.source.kind === 'candidate' ? 'Reported by a candidate' : 'From a prep guide'}: <a href={q.source.url} target="_blank" rel="noreferrer">{q.source.title}</a> ({q.source.date})</p>}
          {q.concept && <p><a href={`#/c/${q.concept}`}>Open the lesson</a></p>}
          <div className="row">
            <button className={rated?.ok === true ? 'chosen' : undefined} aria-pressed={rated?.ok === true} onClick={() => rate(true)}>Got it</button>
            <button className={rated?.ok === false ? 'chosen' : undefined} aria-pressed={rated?.ok === false} onClick={() => rate(false)}>Missed it</button>
          </div>
        </>
      )}
    </section>
  );
}

export function Round({ slot }: { slot: string }) {
  const info = SLOTS.find((x) => x.id === slot) ?? SLOTS[0];
  const [data, setData] = useState<{ questions: Question[]; researched: boolean } | null>(null);
  useEffect(() => { setData(null); loadDaily(info.id as Slot).then(setData); }, [info.id]);
  return (
    <>
      <h1>{info.name}</h1>
      <nav className="tabs" aria-label="Today’s sessions">
        {SLOTS.map((x) => <a key={x.id} href={`#/round/${x.id}`} aria-current={x.id === info.id ? 'page' : undefined}>{x.time}</a>)}
      </nav>
      {!data ? <p role="status">Loading today’s questions…</p> : (
        <>
          <p className="muted">{data.researched ? 'Researched this morning, with sources.' : 'From the built-in question bank.'}</p>
          {data.questions.map((q, i) => <Item key={`${info.id}-${i}-${q.q}`} q={q} k={`${today()}|${info.id}|${i}`} />)}
          {!data.questions.length && <p>No questions yet for the roles you chose.</p>}
        </>
      )}
    </>
  );
}
