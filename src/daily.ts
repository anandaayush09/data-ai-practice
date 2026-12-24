// The day's interview questions: the researched file if there is one, else built from the lessons.
import { CONCEPTS, type Entry } from './content';
import type { Role } from './content/schema';
import { ROLES, levelFor } from './roles';
import { getState, today } from './progress';

export const SLOTS = [
  { id: 'morning', time: '8:30 AM', name: 'Concepts' },
  { id: 'noon', time: '1:00 PM', name: 'Hands-on' },
  { id: 'evening', time: '6:30 PM', name: 'People and business' },
  { id: 'night', time: '9:30 PM', name: 'Mock round' },
] as const;
export type Slot = (typeof SLOTS)[number]['id'];

export interface Question {
  q: string; why?: string; weak?: string; strong: string; structure?: string; followups?: string[];
  role?: Role; concept?: string;
  source?: { url: string; title: string; date: string; kind: 'candidate' | 'guide' };
}

export const isQuestion = (x: unknown): x is Question => {
  const q = x as Question;
  return typeof q?.q === 'string' && typeof q?.strong === 'string' && (!q.source || /^https:\/\//.test(q.source.url));
};

// small seeded generator, so a day's set stays the same on reload
function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ (h >>> 13); return ((h >>> 0) % 100000) / 100000; };
}

function pick<T>(list: T[], n: number, rnd: () => number) {
  const pool = [...list];
  const out: T[] = [];
  while (pool.length && out.length < n) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}

const fromConcept = (c: Entry, rnd: () => number): Question => {
  const item = pick(c.interview, 1, rnd)[0];
  return { q: item.q, weak: item.weak, strong: item.strong, structure: item.points.join('; '), why: `It tests this lesson: ${c.title}.`, concept: c.id };
};

export function builtIn(slot: Slot, date = today()): Question[] {
  const { roles, dsType } = getState().settings;
  const rnd = seeded(date + slot);
  const day = Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 86400000);
  const active = ROLES.map((r) => r.id).filter((r) => roles.includes(r));
  const fits = (rs: Role[]) => CONCEPTS.filter((c) => c.interview.length && levelFor(c, rs, dsType) >= 2);
  const from = (list: Entry[], n: number) => pick(list, n, rnd).map((c) => fromConcept(c, rnd));

  if (slot === 'morning') return from(fits([active[day % active.length]]).filter((c) => c.subject !== 'M'), 3);
  if (slot === 'noon') {
    const all = fits(active);
    return [...from(all.filter((c) => c.subject === 'Q'), 1), ...from(all.filter((c) => ['A', 'R', 'V', 'W', 'B', 'J', 'O'].includes(c.subject)), 2)];
  }
  if (slot === 'evening') {
    const business = CONCEPTS.filter((c) => c.subject === 'U' || c.subject === 'K');
    return [...from(CONCEPTS.filter((c) => c.subject === 'M'), 2), ...from(business.length ? business : CONCEPTS.filter((c) => c.subject === 'N'), 1)];
  }
  const missed = Object.entries(getState().rounds).filter(([k, v]) => k.startsWith(date) && !v.ok).slice(0, 2);
  const again = missed.map(([, v]) => CONCEPTS.flatMap((c) => c.interview.map((i) => ({ c, i }))).find((x) => x.i.q === v.q))
    .filter(Boolean)
    .map((x) => ({ q: x!.i.q, weak: x!.i.weak, strong: x!.i.strong, structure: x!.i.points.join('; '), why: 'You missed this one earlier today.', concept: x!.c.id }));
  return [...from(fits(active).filter((c) => c.subject !== 'M'), 1), ...again];
}

export async function loadDaily(slot: Slot, date = today()): Promise<{ questions: Question[]; researched: boolean }> {
  try {
    const res = await fetch(`daily/${date}.json`);
    if (res.ok) {
      const data = await res.json();
      const list = (data?.slots?.[slot] ?? []).filter(isQuestion);
      if (list.length) return { questions: list, researched: true };
    }
  } catch { /* offline, or no file for today */ }
  return { questions: builtIn(slot, date), researched: false };
}
