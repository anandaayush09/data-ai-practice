// Search over lessons, tool guides, projects and the learner's own concepts. Forgives small spelling slips.
import { CONCEPTS } from './content';
import { GUIDES } from './content/guides';
import { PROJECTS } from './content/projects';
import { subjectById } from './content/subjects';
import type { State } from './progress';

export interface Item { kind: string; title: string; href: string; text: string }
export interface Index { items: (Item & { head: Set<string>; body: Set<string>; low: string })[]; vocab: string[] }

export const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** `extra` adds text to a lesson, by id, such as its longer explanation. */
export function items(own: State['own'], extra: ReadonlyMap<string, string> = new Map()): Item[] {
  return [
    ...CONCEPTS.map((c) => ({
      kind: subjectById.get(c.subject)!.title, title: c.title, href: `#/c/${c.id}`,
      text: [...Object.values(c.understand), ...c.interview.map((i) => i.q), ...c.cards.flat(), extra.get(c.id) ?? ''].join(' '),
    })),
    ...GUIDES.map((g) => ({ kind: 'Tool guide', title: g.title, href: `#/guides/${g.id}`, text: [g.area, g.what, g.task].join(' ') })),
    ...PROJECTS.map((p) => ({ kind: 'Project', title: p.title, href: `#/projects/${p.id}`, text: [p.goal, ...p.steps, ...p.why].join(' ') })),
    ...Object.values(own).filter((o) => !o.deleted).map((o) => ({ kind: 'My concept', title: o.title || 'Untitled', href: `#/own/${o.id}`, text: [o.notes, o.q, o.a].join(' ') })),
  ];
}

export function buildIndex(list: Item[]): Index {
  const vocab = new Set<string>();
  const out = list.map((x) => {
    const head = new Set(words(x.title));
    const body = new Set(words(x.text));
    head.forEach((w) => vocab.add(w));
    body.forEach((w) => vocab.add(w));
    return { ...x, head, body, low: x.title.toLowerCase() };
  });
  return { items: out, vocab: [...vocab] };
}

/** Edits between two words, counting two swapped letters as one. Stops early past `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      row.push(d);
    }
    if (Math.min(...row) > max) return max + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** Indexed words a typed word can stand for, each with a weight. Spelling is only forgiven when nothing matches as typed. */
function matches(word: string, vocab: string[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const v of vocab) if (v === word) out.set(v, 1); else if (word.length > 1 && v.startsWith(word)) out.set(v, 0.7);
  if (out.size || word.length < 4) return out;
  const max = word.length >= 8 ? 2 : 1;
  for (const v of vocab) if (distance(word, v, max) <= max) out.set(v, 0.5);
  return out;
}

export function search(index: Index, query: string, limit = 30): Item[] {
  const typed = words(query);
  if (!typed.length) return [];
  const found = typed.map((w) => matches(w, index.vocab));
  const phrase = query.trim().toLowerCase();
  const scored: { x: Item; score: number }[] = [];
  for (const x of index.items) {
    let score = x.low.includes(phrase) ? 20 : 0;
    const all = found.every((m) => {
      let best = 0;
      for (const [w, weight] of m) best = Math.max(best, x.head.has(w) ? 10 * weight : x.body.has(w) ? 3 * weight : 0);
      score += best;
      return best > 0;
    });
    if (all) scored.push({ x, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.x.title.localeCompare(b.x.title)).slice(0, limit).map((s) => s.x);
}
