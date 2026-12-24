// What a readiness test asks, what it has proved, and what to do next. No React here, so it can be tested.
import type { Entry } from './content';
import type { Deep, Role } from './content/schema';
import { depthFor, levelFor } from './roles';
import { score, type State } from './progress';

export const TEST_MINUTES = 20;
const CHECKED = 6, CODING = 4, SPOKEN = 2;

/** The lessons a test question exists for, once every round is written: important and hands-on. */
export const testable = (c: Entry, roles: Role[]) => roles.some((r) => levelFor(c, [r]) >= 3 && depthFor(c, [r]) === 'working');

/** Never tested first, then missed, then passed longest ago. */
const rank = (c: Entry, s: State) => (!s.tests[c.id] ? 0 : s.tests[c.id].ok ? 2 : 1);

/**
 * Picks the questions: lessons that matter for the chosen roles, at most one per subject while enough subjects remain,
 * no more than four that need code, plus two other lessons to answer aloud.
 */
export function pickTest(concepts: Entry[], deep: Map<string, Deep>, s: State, random = Math.random) {
  const { roles, dsType } = s.settings;
  const pool = concepts
    .filter((c) => deep.has(c.id) && levelFor(c, roles, dsType) > 0)
    .map((c) => ({ c, key: [rank(c, s), -levelFor(c, roles, dsType), s.tests[c.id]?.updated ?? 0, random()] }))
    .sort((a, b) => a.key.reduce((d, x, i) => d || x - b.key[i], 0))
    .map((x) => x.c);

  const checked: Entry[] = [];
  const spoken: Entry[] = [];
  const take = (into: Entry[], want: number, fits: (c: Entry) => boolean) => {
    for (let limit = 1; limit <= want && into.length < want; limit++) {
      for (const c of pool) {
        if (into.length >= want) break;
        if (checked.includes(c) || spoken.includes(c) || !fits(c)) continue;
        if ([...checked, ...spoken].filter((x) => x.subject === c.subject).length < limit) into.push(c);
      }
    }
  };
  const isCode = (c: Entry) => ['python', 'sql'].includes(deep.get(c.id)!.held.kind);
  take(checked, CHECKED, (c) => !isCode(c) || checked.filter(isCode).length < CODING);
  take(spoken, SPOKEN, () => true);
  return { checked: checked.map((c) => c.id), spoken: spoken.map((c) => c.id) };
}

/** Whole percentages for one role: proved and untested of what can be tested, ticked of everything. */
export function readiness(concepts: Entry[], s: State, role: Role) {
  const { dsType } = s.settings;
  const weight = (c: Entry) => levelFor(c, [role], dsType);
  const sum = (list: Entry[], value: (c: Entry) => number = () => 1) => list.reduce((a, c) => a + weight(c) * value(c), 0);
  const mine = concepts.filter((c) => weight(c) > 0);
  const can = mine.filter((c) => testable(c, [role]));
  const pct = (have: number, total: number) => (total ? Math.round((100 * have) / total) : 0);
  return {
    proved: pct(sum(can.filter((c) => s.tests[c.id]?.ok)), sum(can)),
    untested: pct(sum(can.filter((c) => !s.tests[c.id])), sum(can)),
    ticked: pct(sum(mine, (c) => score(c, depthFor(c, [role]), s)), sum(mine)),
  };
}

/** The weakest lesson a test has found, and the most important one no test has looked at. */
export function nextLessons(concepts: Entry[], s: State) {
  const { roles, dsType } = s.settings;
  const level = (c: Entry) => levelFor(c, roles, dsType);
  const can = concepts.filter((c) => testable(c, roles));
  const weakest = can.filter((c) => s.tests[c.id]?.ok === false)
    .sort((a, b) => level(b) - level(a) || s.tests[a.id].updated - s.tests[b.id].updated)[0];
  // an unticked lesson teaches more than one already ticked; `sort` keeps the learning order within a level
  const done = (c: Entry) => (score(c, depthFor(c, roles), s) < 1 ? 0 : 1);
  const untested = can.filter((c) => !s.tests[c.id]).sort((a, b) => done(a) - done(b) || level(b) - level(a))[0];
  return { weakest, untested };
}
