// The readiness test: timed, mixed, no hints or solutions until it is over.
import { useEffect, useRef, useState } from 'react';
import { CONCEPTS, conceptById } from '../content';
import type { Deep, Exercise } from '../content/schema';
import { loadDeep } from '../content/deep';
import { SUBJECTS } from '../content/subjects';
import { drill, getState, today, update, useStore } from '../progress';
import { pickTest, TEST_MINUTES } from '../readiness';
import { runPy, runSql } from '../runtime/client';
import { loadSheet } from '../runtime/sheet';
import { checkSheet, ref } from '../runtime/sheetrun';
import { Editor } from '../components/Editor';
import { inline, Md } from '../components/Md';
import { Speak } from '../components/Speak';

interface Run { started: number; checked: string[]; spoken: string[]; answers: Record<string, string>; results?: Record<string, boolean> }

// A test in progress stays on this device and is left out of backups.
const KEY = 'data-ai-practice-test';
const stored = (): Run | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; } };
const keep = (run: Run | null) => { try { run ? localStorage.setItem(KEY, JSON.stringify(run)) : localStorage.removeItem(KEY); } catch { /* the test still works, it just will not survive a reload */ } };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const parse = <T,>(text: string | undefined, fallback: T): T => { try { return text ? JSON.parse(text) : fallback; } catch { return fallback; } };

async function grade(ex: Exercise, answer: string | undefined): Promise<boolean> {
  if (answer === undefined) return false;
  if (ex.kind === 'python') return (await runPy(answer, ex.tests, ex.packages)).ok;
  if (ex.kind === 'sql') return (await runSql({ setup: ex.setup, user: answer, solution: ex.solution, ordered: ex.ordered })).ok;
  if (ex.kind === 'sheet') {
    await loadSheet();
    return checkSheet(ex.data, parse(answer, {}), ex.answers).every((r) => !r.problem);
  }
  if (ex.kind === 'choice') {
    const picked = parse<number[]>(answer, []);
    return picked.length === ex.answer.length && picked.every((i) => ex.answer.includes(i));
  }
  return false;
}

function Task({ ex, value, onChange }: { ex: Exercise; value: string | undefined; onChange: (v: string) => void }) {
  if (ex.kind === 'python' || ex.kind === 'sql') {
    return (
      <>
        {ex.kind === 'sql' && <details><summary>Tables you can query</summary><pre><code>{ex.setup.trim()}</code></pre></details>}
        <Editor label="Your code" lang={ex.kind} value={value ?? ex.starter} onChange={onChange} />
      </>
    );
  }
  if (ex.kind === 'choice') {
    const picked = parse<number[]>(value, []);
    const multi = ex.answer.length > 1;
    // the first option written is usually the right one, so show them in another fixed order
    const mix = (i: number) => [...ex.options[i]].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);
    return (
      <>
        {ex.code && <pre><code>{ex.code.trim()}</code></pre>}
        <fieldset>
          <legend>{multi ? 'Choose all that apply' : 'Choose one'}</legend>
          {ex.options.map((_, i) => i).sort((a, b) => mix(a) - mix(b)).map((i) => (
            <label className="option" key={i}>
              <input type={multi ? 'checkbox' : 'radio'} checked={picked.includes(i)}
                onChange={(e) => onChange(JSON.stringify(!multi ? [i] : e.target.checked ? [...picked, i] : picked.filter((x) => x !== i)))} />
              <span>{inline(ex.options[i])}</span>
            </label>
          ))}
        </fieldset>
      </>
    );
  }
  if (ex.kind === 'sheet') {
    const inputs = parse<Record<string, string>>(value, {});
    const cells = Object.keys(ex.answers);
    const cols = Math.max(...ex.data.map((r) => r.length), ...cells.map((c) => ref(c).col));
    const rows = Math.max(ex.data.length, ...cells.map((c) => ref(c).row));
    const name = (i: number) => String.fromCharCode(65 + i);
    return (
      <>
        <div className="scroll"><table className="sheet">
          <thead><tr><th><span className="visually-hidden">Row</span></th>{Array.from({ length: cols }, (_, i) => <th key={i}>{name(i)}</th>)}</tr></thead>
          <tbody>{Array.from({ length: rows }, (_, r) => (
            <tr key={r}><th scope="row">{r + 1}</th>{Array.from({ length: cols }, (_, k) => {
              const cell = name(k) + (r + 1);
              return <td key={k} className={cells.includes(cell) ? 'answer' : undefined}>{cells.includes(cell) ? cell : ex.data[r]?.[k] ?? ''}</td>;
            })}</tr>
          ))}</tbody>
        </table></div>
        {cells.map((cell) => (
          <label className="field" key={cell}>Formula in {cell}
            <input className="mono" value={inputs[cell] ?? ''} autoCapitalize="off" autoCorrect="off" spellCheck={false}
              onChange={(e) => onChange(JSON.stringify({ ...inputs, [cell]: e.target.value }))} />
          </label>
        ))}
      </>
    );
  }
  return null;
}

const solutionOf = (ex: Exercise) =>
  ex.kind === 'python' || ex.kind === 'sql' ? ex.solution.trim()
    : ex.kind === 'sheet' ? Object.entries(ex.answers).map(([cell, a]) => `${cell}: ${a.solution}`).join('\n')
      : ex.kind === 'choice' ? ex.answer.map((i) => ex.options[i]).join('\n') : '';

export function Test() {
  const s = useStore();
  const [deep, setDeep] = useState<Map<string, Deep>>();
  const [run, setRun] = useState<Run | null>(stored);
  const [left, setLeft] = useState(0);
  const [marking, setMarking] = useState('');
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const latest = useRef(run);
  latest.current = run;

  useEffect(() => {
    let live = true;
    Promise.all(SUBJECTS.map((x) => loadDeep(x.id)))
      .then((all) => { if (live) setDeep(new Map(all.flatMap((m) => [...m]))); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  const change = (next: Run | null) => { latest.current = next; keep(next); setRun(next); };

  async function finish() {
    const now = latest.current;
    if (!now || now.results || !deep || busy.current) return;
    busy.current = true;
    const results: Record<string, boolean> = {};
    for (const [i, id] of now.checked.entries()) {
      const ex = deep.get(id)?.held;
      if (!ex) continue;
      setMarking(`Marking question ${i + 1} of ${now.checked.length}…`);
      results[id] = await grade(ex, latest.current!.answers[id]).catch(() => false);
    }
    const at = Date.now();
    update((x) => {
      for (const [id, ok] of Object.entries(results)) x.tests[id] = { ok, updated: at };
      x.runs[new Date(now.started).toISOString()] = { right: Object.values(results).filter(Boolean).length, total: Object.keys(results).length, updated: at };
    });
    for (const [id, ok] of Object.entries(results)) drill(id, ok);
    change({ ...latest.current!, results });
    setMarking('');
    busy.current = false;
    window.scrollTo(0, 0);
  }

  // the clock keeps running if the page is left; time up hands the test in
  useEffect(() => {
    if (!run || run.results || !deep) return;
    const tick = () => {
      const rest = Math.max(0, TEST_MINUTES * 60 - Math.floor((Date.now() - run.started) / 1000));
      setLeft(rest);
      if (!rest) finish();
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [run?.started, !!run?.results, deep]);

  if (failed) return <><h1>Readiness test</h1><p role="alert">The questions could not be loaded. Open the app once with a connection, then try again.</p></>;
  if (!deep) return <><h1>Readiness test</h1><p role="status">Loading the questions…</p></>;

  const start = () => change({ started: Date.now(), ...pickTest(CONCEPTS, deep, getState()), answers: {} });

  if (!run) {
    return (
      <>
        <h1>Readiness test</h1>
        <p>{TEST_MINUTES} minutes. Six questions the app can mark, then two to answer aloud. No hints or solutions until you hand it in.</p>
        <p className="muted">Only the marked questions count towards your score. The clock keeps running if you leave the page.</p>
        <p><button className="primary" onClick={start}>Start the test</button></p>
      </>
    );
  }

  const answer = (key: string, value: string) => change({ ...latest.current!, answers: { ...latest.current!.answers, [key]: value } });
  const checked = run.checked.filter((id) => deep.has(id) && conceptById.has(id));
  const spoken = run.spoken.filter((id) => deep.has(id) && conceptById.has(id));
  const done = !!run.results;
  const right = Object.values(run.results ?? {}).filter(Boolean).length;

  return (
    <>
      <h1>{done ? 'Test result' : 'Readiness test'}</h1>
      {done ? (
        <>
          <p role="status"><strong className="num">{right} of {Object.keys(run.results!).length} marked questions correct.</strong> Missed ones come back in your revision tomorrow.</p>
          <div className="row"><button className="primary" onClick={() => change(null)}>Done</button><a className="button" href="#/today">Back to Today</a></div>
        </>
      ) : (
        <p className="row"><span className="num" role="timer">{clock(left)} left</span></p>
      )}

      {checked.map((id, i) => {
        const ex = deep.get(id)!.held;
        const ok = run.results?.[id];
        return (
          <section className="exercise" key={id}>
            <h2 className="question">Question {i + 1}{done ? (ok ? ': correct' : ': not yet') : ''}</h2>
            <Md text={ex.prompt} />
            {done ? (
              <>
                <div className={ok ? 'result pass' : 'result fail'}>
                  <strong>{ok ? 'Correct' : 'Not yet'}</strong>
                  <p>Solution:</p>
                  <pre><code>{solutionOf(ex)}</code></pre>
                  {ex.kind === 'choice' && <Md text={ex.why} />}
                </div>
                {(ex.kind === 'python' || ex.kind === 'sql') && run.answers[id] && <details><summary>Your code</summary><pre><code>{run.answers[id]}</code></pre></details>}
                <p><a href={`#/c/${id}`}>Open the lesson: {conceptById.get(id)!.title}</a></p>
              </>
            ) : <Task ex={ex} value={run.answers[id]} onChange={(v) => answer(id, v)} />}
          </section>
        );
      })}

      {spoken.map((id, i) => {
        const item = deep.get(id)!.interview[0];
        const key = `${today(new Date(run.started))}|test|${i}`;
        const rated = s.rounds[key];
        const rate = (ok: boolean) => update((x) => { x.rounds[key] = { ok, q: item.q, updated: Date.now() }; });
        return (
          <section className="exercise" key={id}>
            <h2 className="question">Aloud {i + 1}: {inline(item.q)}</h2>
            <p className="muted">Not counted in the score.</p>
            <textarea aria-label={`Your notes: ${item.q}`} rows={3} value={run.answers[`say:${id}`] ?? ''} onChange={(e) => answer(`say:${id}`, e.target.value)} />
            <Speak question={item.q} />
            {done && (
              <>
                <h3>A strong answer</h3><div className="model"><Md text={item.strong} /></div>
                <p className="muted">Check you covered: {item.points.join(', ')}.</p>
                <div className="row">
                  <button className={rated?.ok === true ? 'chosen' : undefined} aria-pressed={rated?.ok === true} onClick={() => rate(true)}>Got it</button>
                  <button className={rated?.ok === false ? 'chosen' : undefined} aria-pressed={rated?.ok === false} onClick={() => rate(false)}>Missed it</button>
                </div>
              </>
            )}
          </section>
        );
      })}

      {!done && (
        <section>
          <p className="muted" role="status">{marking || 'Hand in when you are ready. Unanswered questions count as missed.'}</p>
          <button className="primary" disabled={!!marking} onClick={finish}>Hand in the test</button>
        </section>
      )}
    </>
  );
}
