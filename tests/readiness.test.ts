import { describe, it, expect } from 'vitest';
import { CONCEPTS, conceptById } from '../src/content';
import type { Deep } from '../src/content/schema';
import { loadDeep } from '../src/content/deep';
import { SUBJECTS } from '../src/content/subjects';
import { getState, importBackup, exportBackup, resetAll, update } from '../src/progress';
import { nextLessons, pickTest, readiness, testable } from '../src/readiness';

const deep = new Map<string, Deep>((await Promise.all(SUBJECTS.map((s) => loadDeep(s.id)))).flatMap((m) => [...m]));
const seeded = () => { let n = 1; return () => ((n = (n * 16807) % 2147483647) / 2147483647); };
const pick = () => pickTest(CONCEPTS, deep, getState(), seeded());
const isCode = (id: string) => ['python', 'sql'].includes(deep.get(id)!.held.kind);

describe('readiness test', () => {
  it('asks six marked and two spoken questions from different lessons', () => {
    resetAll();
    const { checked, spoken } = pick();
    expect(checked).toHaveLength(6);
    expect(spoken).toHaveLength(2);
    expect(new Set([...checked, ...spoken]).size).toBe(8);
    expect(checked.filter(isCode).length).toBeLessThanOrEqual(4);
    expect(new Set([...checked, ...spoken].map((id) => conceptById.get(id)!.subject)).size).toBeGreaterThanOrEqual(5);
  });

  it('asks about lessons not yet tested before ones already passed', () => {
    resetAll();
    const first = pick();
    update((s) => { for (const id of first.checked) s.tests[id] = { ok: true, updated: 1 }; });
    expect(pick().checked.filter((id) => first.checked.includes(id))).toEqual([]);
  });

  it('counts only passed tests as proved', () => {
    resetAll();
    const before = readiness(CONCEPTS, getState(), 'da');
    expect(before).toEqual({ proved: 0, untested: 100, ticked: 0 });
    const can = CONCEPTS.filter((c) => testable(c, ['da']));
    update((s) => { for (const c of can) s.tests[c.id] = { ok: true, updated: 1 }; });
    expect(readiness(CONCEPTS, getState(), 'da')).toEqual({ proved: 100, untested: 0, ticked: 0 });
    update((s) => { for (const c of can) s.tests[c.id] = { ok: false, updated: 2 }; });
    expect(readiness(CONCEPTS, getState(), 'da')).toEqual({ proved: 0, untested: 0, ticked: 0 });
  });

  it('sends a missed lesson to the next session, and keeps it through a backup', () => {
    resetAll();
    const [missed, passed] = pick().checked;
    update((s) => { s.tests[missed] = { ok: false, updated: 5 }; s.tests[passed] = { ok: true, updated: 5 }; });
    const { weakest, untested } = nextLessons(CONCEPTS, getState());
    expect(weakest?.id).toBe(missed);
    expect(untested && getState().tests[untested.id]).toBeFalsy();
    const backup = exportBackup();
    resetAll();
    importBackup(backup);
    expect(getState().tests[missed]).toEqual({ ok: false, updated: 5 });
  });
});
