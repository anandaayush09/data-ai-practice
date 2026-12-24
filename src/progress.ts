// Everything the learner creates lives here, on this device only.
import { useSyncExternalStore } from 'react';
import type { Depth, Level, Role } from './content/schema';
import type { Entry } from './content';

export type Check = 'implemented' | 'debugged' | 'validated' | 'explain' | 'answer' | 'judge';
export interface Mark { checks: Partial<Record<Check, boolean>>; fails: number; opened: number; updated: number }
export interface Card { box: number; due: string; updated: number }
export interface Story { id: string; title: string; themes: string[]; situation: string; action: string; result: string; updated: number; deleted?: boolean }
export interface Own { id: string; title: string; notes: string; q: string; a: string; updated: number; deleted?: boolean }
export interface State {
  v: 1;
  settings: { roles: Role[]; dsType: string; companionUrl: string; theme: 'auto' | 'light' | 'dark'; updated: number };
  marks: Record<string, Mark>;
  cards: Record<string, Card>;
  drafts: Record<string, { text: string; updated: number }>;
  overrides: Record<string, { depth?: Depth; level?: Level; updated: number }>;
  stories: Record<string, Story>;
  own: Record<string, Own>;
  /** interview answers rated in daily rounds, keyed date|slot|index */
  rounds: Record<string, { ok: boolean; q: string; updated: number }>;
  projects: Record<string, { done: boolean; updated: number }>;
  /** the latest readiness-test result for each lesson */
  tests: Record<string, { ok: boolean; updated: number }>;
  /** finished readiness tests, keyed by when they started */
  runs: Record<string, { right: number; total: number; updated: number }>;
}

const KEY = 'data-ai-practice';
const empty = (): State => ({
  v: 1,
  settings: { roles: ['da', 'ds', 'ai'], dsType: '', companionUrl: '', theme: 'auto', updated: 0 },
  marks: {}, cards: {}, drafts: {}, overrides: {}, stories: {}, own: {}, rounds: {}, projects: {}, tests: {}, runs: {},
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...JSON.parse(raw) };
  } catch { /* storage blocked or damaged: start fresh */ }
  return empty();
}

let state = load();
const subs = new Set<() => void>();
export let saveError = '';

export function update(fn: (s: State) => void) {
  const next = structuredClone(state);
  fn(next);
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveError = '';
  } catch {
    saveError = 'This browser is not saving your progress. Export a backup from Settings.';
  }
  subs.forEach((f) => f());
}

export const getState = () => state;
export const subscribe = (f: () => void) => (subs.add(f), () => { subs.delete(f); });
export const useStore = () => useSyncExternalStore(subscribe, () => state);

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (n: number, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return today(d); };

/** Notes that a lesson was opened. It is not a change, so it never outranks a backup. */
export function opened(id: string) {
  update((s) => { s.marks[id] ??= { checks: {}, fails: 0, opened: Date.now(), updated: 0 }; });
}

export function mark(id: string, fn: (m: Mark) => void) {
  update((s) => {
    const m = (s.marks[id] ??= { checks: {}, fails: 0, opened: Date.now(), updated: 0 });
    fn(m);
    m.updated = Date.now();
  });
}

const BOXES = [1, 2, 4, 8, 16, 32];
/** A missed exercise comes back as a drill; passing it when due spaces the next one further out. */
export function drill(id: string, ok: boolean) {
  const key = `drill:${id}`;
  const due = state.cards[key]?.due;
  if (!ok || (due && due <= today())) reviewCard(key, ok);
}
export function reviewCard(key: string, knew: boolean) {
  update((s) => {
    const box = knew ? Math.min((s.cards[key]?.box ?? -1) + 1, BOXES.length - 1) : 0;
    s.cards[key] = { box, due: addDays(knew ? BOXES[box] : 1), updated: Date.now() };
  });
}

/** Which completion checks make sense for a concept. */
export function checksFor(c: Entry, depth: Depth): Check[] {
  const out: Check[] = [];
  const ex = c.practice ?? [];
  if (depth === 'working') {
    if (ex.some((e) => !('bug' in e && e.bug) && e.kind !== 'story')) out.push('implemented');
    if (ex.some((e) => 'bug' in e && e.bug)) out.push('debugged');
    if (ex.some((e) => e.kind === 'sql' || e.kind === 'sheet')) out.push('validated');
  }
  out.push('explain', 'answer');
  if (depth !== 'awareness') out.push('judge');
  return out;
}

export const CHECK_NAMES: Record<Check, string> = {
  implemented: 'Can implement', debugged: 'Can debug', validated: 'Validated the output',
  explain: 'Can explain it', answer: 'Can answer interview questions', judge: 'Know when to use it, and when it misleads',
};

export function score(c: Entry, depth: Depth, s: State): number {
  const list = checksFor(c, depth);
  return list.filter((k) => s.marks[c.id]?.checks[k]).length / list.length;
}

export const exportBackup = () => JSON.stringify(state, null, 1);

type Stamped = { updated?: number };
const newer = <T extends Stamped>(a: Record<string, T>, b: Record<string, T>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b ?? {})) if (!out[k] || (v.updated ?? 0) > (out[k].updated ?? 0)) out[k] = v;
  return out;
};

// Ticks from both copies are kept; where both set the same tick, the newer one decides.
const mergeMarks = (a: Record<string, Mark>, b: Record<string, Mark>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const mine = out[k];
    if (!mine) { out[k] = v; continue; }
    const [old, recent] = v.updated > mine.updated ? [mine, v] : [v, mine];
    out[k] = { checks: { ...old.checks, ...recent.checks }, fails: Math.max(old.fails, recent.fails), opened: Math.min(old.opened, recent.opened), updated: recent.updated };
  }
  return out;
};

export function parseBackup(text: string): State {
  const b = JSON.parse(text) as State;
  if (b?.v !== 1 || typeof b.marks !== 'object') throw new Error('This file is not a backup from this app.');
  return b;
}

/** Combines two copies: for each item the more recently changed one wins. */
export function merge(a: State, b: State): State {
  return {
    v: 1,
    marks: mergeMarks(a.marks, b.marks),
    cards: newer(a.cards, b.cards),
    drafts: newer(a.drafts, b.drafts),
    overrides: newer(a.overrides, b.overrides),
    stories: newer(a.stories, b.stories),
    own: newer(a.own, b.own),
    rounds: newer(a.rounds, b.rounds),
    projects: newer(a.projects, b.projects),
    tests: newer(a.tests, b.tests),
    runs: newer(a.runs, b.runs),
    settings: (b.settings?.updated ?? 0) > a.settings.updated ? { ...a.settings, ...b.settings } : a.settings,
  };
}

export const replaceState = (next: State) => update((s) => { Object.assign(s, next); });
export const importBackup = (text: string) => replaceState(merge(state, parseBackup(text)));

export function resetAll() {
  // sync goes off first, so that an empty device cannot be mistaken for newer work
  try {
    localStorage.removeItem('data-ai-practice-sync');
    localStorage.removeItem('data-ai-practice-test');
  } catch { /* storage blocked */ }
  update((s) => Object.assign(s, empty()));
}
