import { useEffect, useState } from 'react';
import type { Exercise } from '../content/schema';
import type { Entry } from '../content';
import { drill, getState, mark, update } from '../progress';
import { runPy, runSql, stopPy, stopSql } from '../runtime/client';
import { loadSheet } from '../runtime/sheet';
import { checkSheet, ref } from '../runtime/sheetrun';
import type { Table } from '../runtime/sqlrun';
import { evaluate, sqlFor, type Filters } from '../runtime/context';
import { Editor } from './Editor';
import { inline, Md } from './Md';

export const draftOf = (key: string, fallback: string) => getState().drafts[key]?.text ?? fallback;
export const saveDraft = (key: string, text: string) => update((s) => { s.drafts[key] = { text, updated: Date.now() }; });

function useDraft(key: string, fallback: string) {
  const [text, setText] = useState(() => draftOf(key, fallback));
  return [text, (v: string) => { setText(v); saveDraft(key, v); }] as const;
}

function record(concept: Entry, ex: Exercise, ok: boolean) {
  drill(concept.id, ok);
  mark(concept.id, (m) => {
    if (!ok) { m.fails++; return; }
    if ('bug' in ex && ex.bug) m.checks.debugged = true;
    else m.checks.implemented = true;
    if (ex.kind === 'sql' || ex.kind === 'sheet') m.checks.validated = true;
  });
}

const Result = ({ ok, children }: { ok: boolean; children: React.ReactNode }) => (
  <div className={ok ? 'result pass' : 'result fail'} role="status">{children}</div>
);

const Grid = ({ table }: { table: Table }) => (
  <div className="scroll"><table>
    <thead><tr>{table.columns.map((x, i) => <th key={i}>{x}</th>)}</tr></thead>
    <tbody>{table.rows.slice(0, 50).map((r, i) => <tr key={i}>{r.map((x, k) => <td className="num" key={k}>{x}</td>)}</tr>)}</tbody>
  </table></div>
);

function Code({ concept, ex, id }: { concept: Entry; ex: Exercise & { kind: 'python' | 'sql' }; id: string }) {
  const [code, setCode] = useDraft(id, ex.starter);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ ok: boolean; out?: string; error?: string; message?: string; table?: Table } | null>(null);
  const [show, setShow] = useState(false);
  const [sure, setSure] = useState(false);
  const reset = () => { setCode(ex.starter); setRes(null); setSure(false); };

  async function run() {
    setBusy(true);
    setRes(null);
    const r = ex.kind === 'python'
      ? await runPy(code, ex.tests, ex.packages)
      : await runSql({ setup: ex.setup, user: code, solution: ex.solution, ordered: ex.ordered });
    setRes(r);
    setBusy(false);
    record(concept, ex, r.ok);
  }

  return (
    <>
      {ex.kind === 'sql' && <details><summary>Tables you can query</summary><pre><code>{ex.setup.trim()}</code></pre></details>}
      <Editor label="Your code" lang={ex.kind} value={code} onChange={setCode} />
      <div className="row">
        <button className="primary" onClick={run} disabled={busy}>{busy ? 'Running…' : 'Run and check'}</button>
        {busy && <button onClick={ex.kind === 'python' ? stopPy : stopSql}>Stop</button>}
        {sure
          ? <><button onClick={reset}>Yes, discard my code</button><button onClick={() => setSure(false)}>Keep it</button></>
          : <button onClick={() => (code === ex.starter ? reset() : setSure(true))}>Reset</button>}
        <button onClick={() => setShow(!show)} aria-expanded={show}>{show ? 'Hide solution' : 'Show solution'}</button>
      </div>
      {ex.hint && <details><summary>Hint</summary><Md text={ex.hint} /></details>}
      {show && <pre><code>{ex.solution.trim()}</code></pre>}
      {busy && <p className="muted" role="status">Starting the engine takes a few seconds the first time…</p>}
      {res && (
        <Result ok={res.ok}>
          <strong>{res.ok ? 'Correct' : 'Not yet'}</strong>
          {res.message && <p>{res.message}</p>}
          {res.error && <pre><code>{res.error}</code></pre>}
          {res.out && <pre><code>{res.out}</code></pre>}
          {res.table && <Grid table={res.table} />}
        </Result>
      )}
    </>
  );
}

function Sheet({ concept, ex, id }: { concept: Entry; ex: Exercise & { kind: 'sheet' }; id: string }) {
  const [saved, setSaved] = useDraft(id, '{}');
  const inputs = JSON.parse(saved) as Record<string, string>;
  const [res, setRes] = useState<ReturnType<typeof checkSheet> | null>(null);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const cells = Object.keys(ex.answers);
  const cols = Math.max(...ex.data.map((r) => r.length), ...cells.map((c) => ref(c).col));
  const rows = Math.max(ex.data.length, ...cells.map((c) => ref(c).row));
  const name = (i: number) => String.fromCharCode(65 + i);

  async function check() {
    try {
      await loadSheet();
      const r = checkSheet(ex.data, inputs, ex.answers);
      setRes(r);
      setError('');
      record(concept, ex, r.every((x) => !x.problem));
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <>
      <div className="scroll"><table className="sheet">
        <thead><tr><th><span className="visually-hidden">Row</span></th>{Array.from({ length: cols }, (_, i) => <th key={i}>{name(i)}</th>)}</tr></thead>
        <tbody>{Array.from({ length: rows }, (_, r) => (
          <tr key={r}><th scope="row">{r + 1}</th>{Array.from({ length: cols }, (_, k) => {
            const cell = name(k) + (r + 1);
            const hit = res?.find((x) => x.cell === cell);
            return <td key={k} className={cells.includes(cell) ? 'answer' : undefined}>{cells.includes(cell) ? (hit && !hit.problem ? hit.got : cell) : ex.data[r]?.[k] ?? ''}</td>;
          })}</tr>
        ))}</tbody>
      </table></div>
      {cells.map((cell) => (
        <label className="field" key={cell}>Formula in {cell}
          <input className="mono" value={inputs[cell] ?? ''} autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onChange={(e) => setSaved(JSON.stringify({ ...inputs, [cell]: e.target.value }))} />
        </label>
      ))}
      <div className="row">
        <button className="primary" onClick={check}>Check formulas</button>
        <button onClick={() => setShow(!show)} aria-expanded={show}>{show ? 'Hide solution' : 'Show solution'}</button>
      </div>
      {ex.hint && <details><summary>Hint</summary><Md text={ex.hint} /></details>}
      {show && <pre><code>{cells.map((c) => `${c}: ${ex.answers[c].solution}`).join('\n')}</code></pre>}
      {error && <Result ok={false}>{error}</Result>}
      {res && <Result ok={res.every((x) => !x.problem)}>
        <strong>{res.every((x) => !x.problem) ? 'Correct' : 'Not yet'}</strong>
        {res.filter((x) => x.problem).map((x) => <p key={x.cell}>{x.cell}: {x.problem}</p>)}
      </Result>}
    </>
  );
}

function Choice({ concept, ex }: { concept: Entry; ex: Exercise & { kind: 'choice' } }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const multi = ex.answer.length > 1;
  const mix = (i: number) => [...ex.options[i]].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);
  const order = ex.options.map((_, i) => i).sort((a, b) => mix(a) - mix(b));
  const ok = picked.length === ex.answer.length && picked.every((i) => ex.answer.includes(i));
  return (
    <>
      {ex.code && <pre><code>{ex.code.trim()}</code></pre>}
      <fieldset>
        <legend>{multi ? 'Choose all that apply' : 'Choose one'}</legend>
        {order.map((i) => (
          <label className="option" key={i}>
            <input type={multi ? 'checkbox' : 'radio'} checked={picked.includes(i)}
              onChange={(e) => { setDone(false); setPicked(!multi ? [i] : e.target.checked ? [...picked, i] : picked.filter((x) => x !== i)); }} />
            <span>{inline(ex.options[i])}</span>
          </label>
        ))}
      </fieldset>
      <div className="row"><button className="primary" disabled={!picked.length} onClick={() => { setDone(true); record(concept, ex, ok); }}>Check</button></div>
      {done && <Result ok={ok}><strong>{ok ? 'Correct' : 'Not yet'}</strong>{ok ? <Md text={ex.why} /> : <p>Change your choice and check again.</p>}</Result>}
    </>
  );
}

function Case({ concept, ex, id }: { concept: Entry; ex: Exercise & { kind: 'case' }; id: string }) {
  const [open, setOpen] = useState(0);
  useEffect(() => { if (open === ex.steps.length) record(concept, ex, true); }, [open]);
  return (
    <ol className="steps">
      {ex.steps.slice(0, open + 1).map((step, i) => <CaseStep key={i} id={`${id}-${i}`} step={step} shown={i < open} onShow={() => setOpen(i + 1)} />)}
    </ol>
  );
}

function CaseStep({ step, shown, onShow, id }: { step: { ask: string; model: string }; shown: boolean; onShow: () => void; id: string }) {
  const [text, setText] = useDraft(id, '');
  return (
    <li>
      <Md text={step.ask} />
      <textarea aria-label="Your answer" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      {shown ? <div className="model"><Md text={step.model} /></div> : <div className="row"><button onClick={onShow}>Compare</button></div>}
    </li>
  );
}

function Story({ ex, id }: { ex: Exercise & { kind: 'story' }; id: string }) {
  const [text, setText] = useDraft(id, '');
  return (
    <>
      <ul>{ex.tips.map((t) => <li key={t}>{t}</li>)}</ul>
      <textarea aria-label="Your story" rows={8} value={text} onChange={(e) => setText(e.target.value)} />
      <p><a href="#/stories">Keep the finished version in your story bank</a></p>
    </>
  );
}

const same = (typed: string, expect: string) => {
  const number = (s: string) => Number(s.replace(/[,%\s₹$]/g, ''));
  return Number.isFinite(number(expect)) ? Number.isFinite(number(typed)) && Math.abs(number(typed) - number(expect)) < 0.51 : typed.trim().toLowerCase() === expect.toLowerCase();
};

function FileTask({ concept, ex, id }: { concept: Entry; ex: Exercise & { kind: 'file' }; id: string }) {
  const [saved, setSaved] = useDraft(id, '{}');
  const inputs = JSON.parse(saved) as Record<string, string>;
  const [wrong, setWrong] = useState<number[] | null>(null);
  const check = () => {
    const bad = ex.checks.flatMap((c, i) => (same(inputs[i] ?? '', c.expect) && inputs[i]?.trim() ? [] : [i]));
    setWrong(bad);
    record(concept, ex, !bad.length);
    if (!bad.length) mark(concept.id, (m) => { m.checks.validated = true; });
  };
  return (
    <>
      <ul>{ex.files.map((f) => <li key={f}><a href={`practice-files/${f}`} download={f}>Download {f}</a></li>)}</ul>
      {ex.checks.map((c, i) => (
        <label className="field" key={c.ask}>{c.ask}
          <input inputMode="decimal" value={inputs[i] ?? ''} onChange={(e) => { setWrong(null); setSaved(JSON.stringify({ ...inputs, [i]: e.target.value })); }} />
        </label>
      ))}
      <div className="row"><button className="primary" onClick={check}>Check my totals</button></div>
      {wrong && <Result ok={!wrong.length}>
        <strong>{wrong.length ? 'Not yet' : 'Correct'}</strong>
        {wrong.map((i) => <p key={i}>Check again: {ex.checks[i].ask}</p>)}
      </Result>}
    </>
  );
}

function Explore({ ex }: { ex: Exercise & { kind: 'explore' } }) {
  const [filters, setFilters] = useState<Filters>({});
  const [at, setAt] = useState(0);
  const m = ex.measures[at];
  const { value, included } = evaluate(ex.columns, ex.rows, filters, m);
  return (
    <>
      <div className="row">
        {ex.slicers.map((col) => (
          <label className="field" key={col}>Slicer: {col}
            <select value={filters[col] ?? ''} onChange={(e) => setFilters({ ...filters, [col]: e.target.value })}>
              <option value="">All</option>
              {[...new Set(ex.rows.map((r) => r[ex.columns.indexOf(col)]))].map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
        ))}
        <label className="field">Measure
          <select value={at} onChange={(e) => setAt(Number(e.target.value))}>{ex.measures.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}</select>
        </label>
      </div>
      <pre><code>{m.dax}</code></pre>
      <p role="status"><strong>{m.name}: {value}{m.share ? '%' : ''}</strong> from {included.filter(Boolean).length} of {ex.rows.length} rows</p>
      <div className="scroll"><table>
        <thead><tr>{ex.columns.map((c) => <th key={c}>{c}</th>)}<th>Counted</th></tr></thead>
        <tbody>{ex.rows.map((r, i) => <tr key={i} className={included[i] ? 'in' : 'out'}>{r.map((v, k) => <td key={k}>{v}</td>)}<td>{included[i] ? 'yes' : 'no'}</td></tr>)}</tbody>
      </table></div>
      <details><summary>The same in SQL</summary><pre><code>{sqlFor(ex.columns, filters, m)}</code></pre></details>
    </>
  );
}

export function ExerciseView({ concept, ex, index, label }: { concept: Entry; ex: Exercise; index: number; label?: string }) {
  const id = `${concept.id}:${index}`;
  const kind = 'bug' in ex && ex.bug ? 'Find the bug' : ex.kind === 'case' ? 'Case' : ex.kind === 'story' ? 'Your story' : ex.kind === 'file' ? 'Real file task' : ex.kind === 'explore' ? 'Filter context explorer' : '';
  return (
    <section className="exercise">
      <h3>{label ? (kind ? `${label}: ${kind.toLowerCase()}` : label) : kind || `Exercise ${index + 1}`}</h3>
      <Md text={ex.prompt} />
      {ex.kind === 'python' || ex.kind === 'sql' ? <Code concept={concept} ex={ex} id={id} />
        : ex.kind === 'sheet' ? <Sheet concept={concept} ex={ex} id={id} />
          : ex.kind === 'choice' ? <Choice concept={concept} ex={ex} />
            : ex.kind === 'case' ? <Case concept={concept} ex={ex} id={id} />
              : ex.kind === 'file' ? <FileTask concept={concept} ex={ex} id={id} />
                : ex.kind === 'explore' ? <Explore ex={ex} />
                  : <Story ex={ex} id={id} />}
    </section>
  );
}
