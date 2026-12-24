import { CONCEPTS, conceptById } from '../content';
import { subjectById } from '../content/subjects';
import { ROLES } from '../roles';
import { today, useStore } from '../progress';
import { nextLessons, readiness, TEST_MINUTES } from '../readiness';
import { SLOTS } from '../daily';
import { Cards, dueCards } from './Concept';

export function Today({ sub }: { sub: string }) {
  const s = useStore();
  const { roles } = s.settings;
  const allCards = new Map(CONCEPTS.flatMap((c) => c.cards.map((card, i) => [`${c.id}#${i}`, card] as [string, [string, string]])));
  const due = dueCards(s.cards).filter((k) => allCards.has(k));
  const drills = dueCards(s.cards).flatMap((k) => (k.startsWith('drill:') ? conceptById.get(k.slice(6)) ?? [] : []));
  if (sub === 'revise') return (<><h1>Revision</h1>{due.length ? <Cards keys={due.slice(0, 20)} cards={allCards} /> : <p>Nothing is due today.</p>}</>);

  const { weakest, untested } = nextLessons(CONCEPTS, s);
  const steps = [
    due.length ? { href: '#/today/revise', title: `Revise ${due.length} card${due.length > 1 ? 's' : ''}`, note: 'due today' } : null,
    drills.length ? { href: `#/c/${drills[0].id}/practice`, title: drills[0].title, note: 'retry the exercise you missed' } : null,
    weakest && weakest !== drills[0] ? { href: `#/c/${weakest.id}`, title: weakest.title, note: 'your weakest tested lesson' } : null,
    untested ? { href: `#/c/${untested.id}`, title: untested.title, note: `${subjectById.get(untested.subject)!.title}, not yet tested` } : null,
  ].filter((x) => x !== null);
  const last = Object.entries(s.runs).sort(([a], [b]) => b.localeCompare(a))[0]?.[1];

  return (
    <>
      <h1>Today</h1>
      <section>
        <h2>Your next {TEST_MINUTES} minutes</h2>
        <ul className="list">
          {steps.map((x) => <li key={x.href + x.title}><a href={x.href}><span>{x.title}</span><span className="muted">{x.note}</span></a></li>)}
        </ul>
        {!steps.length && <p className="muted">Nothing is waiting. Take a readiness test to find the next gap.</p>}
      </section>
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
        <h2>Where am I ready?</h2>
        {ROLES.filter((r) => roles.includes(r.id)).map((r) => {
          const x = readiness(CONCEPTS, s, r.id);
          return (
            <div key={r.id}>
              <label className="meter">
                <span>{r.name}</span><progress max={100} value={x.proved} /><span className="num">{x.proved}%</span>
              </label>
              <p className="muted num">{x.proved}% proved in tests, {x.untested}% not yet tested, {x.ticked}% ticked by you.</p>
            </div>
          );
        })}
        <p className="muted">The bar shows only what a test has proved, weighted by importance.{last ? ` Last test: ${last.right} of ${last.total}.` : ''}</p>
        <p><a className="button primary" href="#/test">Readiness test, {TEST_MINUTES} minutes</a></p>
      </section>
    </>
  );
}
