import { Fragment, useEffect, useState } from 'react';
import { conceptById, CONCEPTS, type Entry } from '../content';
import { CHECKED } from '../content/checked';
import { subjectById } from '../content/subjects';
import type { Depth, Level } from '../content/schema';
import { depthFor, levelFor, DEPTH_NAMES, LEVEL_NAMES } from '../roles';
import { addDays, CHECK_NAMES, checksFor, mark, opened, reviewCard, today, update, useStore } from '../progress';
import { ExerciseView, draftOf, saveDraft } from '../components/Exercise';
import { useDeep } from '../content/deep';
import type { Deep, Example } from '../content/schema';
import { inline, Md } from '../components/Md';
import { Speak } from '../components/Speak';
import { askLink } from './Settings';

const TABS = ['understand', 'practice', 'interview', 'apply', 'revise'] as const;
const LABELS = { understand: 'Understand', practice: 'Practice', interview: 'Interview', apply: 'Apply', revise: 'Revise' };
const PARTS: [keyof Entry['understand'], string][] = [
  ['what', 'What it is'], ['why', 'Why it matters'], ['how', 'How it works'], ['code', 'In code'], ['when', 'When to use it'],
  ['alternatives', 'Alternatives'], ['misleads', 'How this misleads people'], ['atScale', 'When it fails at scale'],
];

export function Cards({ keys, cards }: { keys: string[]; cards: Map<string, [string, string]> }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [queue] = useState(keys);
  if (i >= queue.length) return <p className="muted">That is every card for now. They come back on later days.</p>;
  const [q, a] = cards.get(queue[i])!;
  const answer = (knew: boolean) => { reviewCard(queue[i], knew); setOpen(false); setI(i + 1); };
  return (
    <section className="card">
      <p className="muted num">Card {i + 1} of {queue.length}</p>
      <Md text={q} />
      {open ? (
        <>
          <div className="model"><Md text={a} /></div>
          <div className="row"><button className="primary" onClick={() => answer(true)}>I knew it</button><button onClick={() => answer(false)}>Show again tomorrow</button></div>
        </>
      ) : <div className="row"><button className="primary" onClick={() => setOpen(true)}>Show answer</button></div>}
    </section>
  );
}

/** Follow-up questions, one at a time, as an interviewer would ask them. */
function Followups({ list }: { list: [string, string][] }) {
  const [asked, setAsked] = useState(0);
  const [answered, setAnswered] = useState(0);
  return (
    <>
      {list.slice(0, asked).map(([q, a], i) => (
        <div className="followup" key={q}>
          <h4>{inline(q)}</h4>
          {i < answered ? <div className="model"><Md text={a} /></div> : <div className="row"><button onClick={() => setAnswered(i + 1)}>Show answer</button></div>}
        </div>
      ))}
      {asked < list.length && answered === asked && (
        <div className="row"><button onClick={() => setAsked(asked + 1)}>{asked ? 'Next follow-up' : 'Ask me a follow-up'}</button></div>
      )}
    </>
  );
}

function Question({ item, id }: { item: Deep['interview'][number]; id: string }) {
  const key = id;
  const [text, setText] = useState(() => draftOf(key, ''));
  const [open, setOpen] = useState(false);
  return (
    <section className="exercise">
      <h3 className="question">{inline(item.q)}</h3>
      <textarea aria-label={`Your answer: ${item.q}`} rows={4} value={text} onChange={(e) => { setText(e.target.value); saveDraft(key, e.target.value); }} />
      <Speak question={item.q} />
      <div className="row"><button onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide answers' : 'Compare'}</button></div>
      {open && (
        <>
          <h4>A weak answer</h4><Md text={item.weak} />
          <h4>A professional answer</h4><div className="model"><Md text={item.strong} /></div>
          <h4>Check yours covers</h4><ul>{item.points.map((p) => <li key={p}>{p}</li>)}</ul>
          {!!item.followups?.length && <Followups list={item.followups} />}
        </>
      )}
    </section>
  );
}

function Worked({ example }: { example: Example }) {
  return (
    <section>
      <h2>Worked example</h2>
      {example.kind === 'sql' && <details><summary>Tables used</summary><pre><code>{example.setup.trim()}</code></pre></details>}
      {example.kind === 'sheet' && (
        <div className="scroll"><table><tbody>{example.data.map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k}>{v}</td>)}</tr>)}</tbody></table></div>
      )}
      {example.kind === 'text' ? <Md text={example.code} /> : <pre><code>{example.code.trim()}</code></pre>}
      {example.kind === 'sql' && example.dax && <><h3>The same measure in DAX</h3><pre><code>{example.dax.trim()}</code></pre></>}
      <h3>{example.kind === 'text' ? 'A model answer' : 'Output'}</h3>
      {example.kind === 'text' ? <div className="model"><Md text={example.output} /></div> : <pre className="output"><code>{example.output}</code></pre>}
      <h3>What happened</h3>
      <ol>{example.steps.map((s) => <li key={s}>{inline(s)}</li>)}</ol>
    </section>
  );
}

const DEEP_LABELS = ['Warm-up', 'Interview level', 'Hard'];

export function Concept({ id, tab }: { id: string; tab: string }) {
  const s = useStore();
  const concept = conceptById.get(id);
  useEffect(() => { if (concept) opened(concept.id); }, [id]);
  const deep = useDeep(id);
  const checked = deep?.checked ?? CHECKED[id];
  if (!concept) return <p>That lesson does not exist. <a href="#/learn">See all subjects</a></p>;

  const { roles, dsType } = s.settings;
  const over = s.overrides[id];
  const depth = over?.depth ?? depthFor(concept, roles);
  const level = over?.level ?? levelFor(concept, roles, dsType);
  const current = (TABS as readonly string[]).includes(tab) ? tab as typeof TABS[number] : 'understand';
  const checks = checksFor(concept, depth);
  const at = CONCEPTS.indexOf(concept);
  const next = CONCEPTS[at + 1];
  const override = (patch: { depth?: Depth; level?: Level }) => update((x) => { x.overrides[id] = { ...x.overrides[id], ...patch, updated: Date.now() }; });
  const cards = new Map(concept.cards.map((c, i) => [`${id}#${i}`, c] as [string, [string, string]]));

  return (
    <article>
      <p><a href={`#/learn/${concept.subject}`}>{subjectById.get(concept.subject)!.title}</a></p>
      <header className="title-row">
        <h1>{concept.title}</h1>
        <a className="button" href={askLink(s.settings.companionUrl, id)} target={s.settings.companionUrl ? '_blank' : undefined} rel="noreferrer">Ask</a>
      </header>
      <div className="row">
        <label className="inline">Depth
          <select value={depth} onChange={(e) => override({ depth: e.target.value as Depth })}>
            {Object.entries(DEPTH_NAMES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        <label className="inline">Importance
          <select value={level} onChange={(e) => override({ level: Number(e.target.value) as Level })}>
            {LEVEL_NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}
          </select>
        </label>
      </div>

      <nav className="tabs" aria-label="Lesson parts">
        {TABS.map((t) => <a key={t} href={`#/c/${id}/${t}`} aria-current={t === current ? 'page' : undefined}>{LABELS[t]}</a>)}
      </nav>

      {current === 'understand' && PARTS.map(([k, name]) => (
        <Fragment key={k}>
          {concept.understand[k] && (
            <section className={k === 'misleads' ? 'warn' : undefined}>
              <h2>{name}</h2>
              {k === 'code' ? <pre><code>{concept.understand[k]!.trim()}</code></pre> : <Md text={concept.understand[k]!} />}
            </section>
          )}
          {k === 'why' && deep && (
            <>
              <section><h2>In depth</h2><Md text={deep.teach} /></section>
              <Worked example={deep.example} />
            </>
          )}
        </Fragment>
      ))}
      {current === 'understand' && concept.more && <p className="muted">Read more: {concept.more}</p>}
      {current === 'understand' && checked && (
        <p className="muted">Checked against {checked.url ? <a href={checked.url} target="_blank" rel="noreferrer">{checked.source}</a> : checked.source} on {checked.date}.</p>
      )}
      {current === 'practice' && (
        <>
          {concept.practice?.map((ex, i) => <ExerciseView key={`${id}-${i}`} concept={concept} ex={ex} index={i} />)}
          {deep?.practice.map((ex, i) => <ExerciseView key={`${id}-d${i}`} concept={concept} ex={ex} index={(concept.practice?.length ?? 0) + i} label={DEEP_LABELS[i]} />)}
          {!concept.practice?.length && deep === null && <p className="muted">This topic is for understanding. Try the interview questions.</p>}
        </>
      )}
      {current === 'interview' && [...concept.interview, ...deep?.interview ?? []].map((item, i) => <Question key={`${id}-${i}`} id={`${id}:q${i}`} item={item} />)}
      {current === 'apply' && (concept.apply?.length
        ? <dl className="apply">{concept.apply.map(([f, t]) => <div key={f + t}><dt>{f}</dt><dd><Md text={t} /></dd></div>)}</dl>
        : <p className="muted">No separate scenarios here. Use the interview questions to practise applying it.</p>)}
      {current === 'revise' && (
        <>
          {(s.marks[id]?.fails ?? 0) > 0 && <p>You have had {s.marks[id].fails} failed checks here. Redo the exercise after these cards.</p>}
          <Cards key={id} keys={[...cards.keys()]} cards={cards} />
        </>
      )}

      <section className="done">
        <h2>Where you are</h2>
        {checks.map((k) => (
          <label className="option" key={k}>
            <input type="checkbox" checked={!!s.marks[id]?.checks[k]}
              disabled={k === 'implemented' || k === 'debugged' || k === 'validated'}
              onChange={(e) => {
                mark(id, (m) => { m.checks[k] = e.target.checked; });
                if (e.target.checked) update((x) => { cards.forEach((_, key) => { x.cards[key] ??= { box: 0, due: addDays(1), updated: Date.now() }; }); });
              }} />
            <span>{CHECK_NAMES[k]}{(k === 'implemented' || k === 'debugged' || k === 'validated') && <span className="muted">, ticked when the check passes</span>}</span>
          </label>
        ))}
      </section>
      {next && <p><a className="button" href={`#/c/${next.id}`}>Next: {next.title}</a></p>}
    </article>
  );
}
export const dueCards = (cards: Record<string, { due: string }>) => Object.keys(cards).filter((k) => cards[k].due <= today());
