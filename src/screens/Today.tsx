import { CONCEPTS, conceptById } from '../content';
import { subjectById } from '../content/subjects';
import { DEPTH_NAMES, ROLES, depthFor, levelFor } from '../roles';
import { score, today, useStore } from '../progress';
import { SLOTS } from '../daily';
import { Cards, dueCards } from './Concept';

export function Today({ sub }: { sub: string }) {
  const s = useStore();
  const { roles, dsType } = s.settings;
  const allCards = new Map(CONCEPTS.flatMap((c) => c.cards.map((card, i) => [`${c.id}#${i}`, card] as [string, [string, string]])));
  const due = dueCards(s.cards).filter((k) => allCards.has(k));
  const drills = dueCards(s.cards).flatMap((k) => (k.startsWith('drill:') ? conceptById.get(k.slice(6)) ?? [] : []));
  if (sub === 'revise') return (<><h1>Revision</h1>{due.length ? <Cards keys={due.slice(0, 20)} cards={allCards} /> : <p>Nothing is due today.</p>}</>);

  // next lesson: first unfinished one in learning order, important ones first
  const open = CONCEPTS.filter((c) => score(c, depthFor(c, roles), s) < 1);
  const next = [4, 3, 2].map((lvl) => open.filter((c) => levelFor(c, roles, dsType) === lvl)).find((l) => l.length)?.slice(0, 4) ?? open.slice(0, 4);

  return (
    <>
      <h1>Today</h1>
      <section>
        <h2>Interview practice</h2>
        <ul className="list">
          {SLOTS.map((x) => {
            const n = Object.keys(s.rounds).filter((k) => k.startsWith(`${today()}|${x.id}|`)).length;
            return <li key={x.id}><a href={`#/round/${x.id}`}><span className="time">{x.time}</span><span>{x.name}</span><span className="muted num">{n ? `${n} answered` : ''}</span></a></li>;
          })}
        </ul>
      </section>
      <section>
        <h2>Revision</h2>
        {due.length > 0 && <p><a className="button" href="#/today/revise">Revise {due.length} card{due.length > 1 ? 's' : ''}</a></p>}
        {!due.length && !drills.length && <p className="muted">Nothing is due. Cards appear after you finish parts of a lesson.</p>}
        {drills.length > 0 && (
          <>
            <p>Exercises you missed, ready to try again:</p>
            <ul className="list">
              {drills.slice(0, 8).map((c) => <li key={c.id}><a href={`#/c/${c.id}/practice`}><span>{c.title}</span><span className="muted">{subjectById.get(c.subject)!.title}</span></a></li>)}
            </ul>
          </>
        )}
      </section>
      <section>
        <h2>Learn next</h2>
        <ul className="list">
          {next.map((c) => <li key={c.id}><a href={`#/c/${c.id}`}><span>{c.title}</span><span className="muted">{subjectById.get(c.subject)!.title}, {DEPTH_NAMES[depthFor(c, roles)].toLowerCase()}</span></a></li>)}
        </ul>
      </section>
      <section>
        <h2>Where am I ready?</h2>
        {ROLES.filter((r) => roles.includes(r.id)).map((r) => {
          const mine = CONCEPTS.filter((c) => levelFor(c, [r.id], dsType) > 0);
          const total = mine.reduce((a, c) => a + levelFor(c, [r.id], dsType), 0);
          const have = mine.reduce((a, c) => a + levelFor(c, [r.id], dsType) * score(c, depthFor(c, [r.id]), s), 0);
          const pct = total ? Math.round((100 * have) / total) : 0;
          return (
            <label className="meter" key={r.id}>
              <span>{r.name}</span><progress max={100} value={pct} /><span className="num">{pct}%</span>
            </label>
          );
        })}
        <p className="muted">Counted over the lessons written so far, weighted by importance.</p>
      </section>
    </>
  );
}
