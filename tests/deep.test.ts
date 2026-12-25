import { describe, it, expect } from 'vitest';
import { CONCEPTS, conceptById } from '../src/content';
import type { Deep } from '../src/content/schema';
import { loadDeep } from '../src/content/deep';
import { SUBJECTS } from '../src/content/subjects';
import { depthFor, levelFor, ROLES } from '../src/roles';

const files = import.meta.glob<Deep>('../src/content/deep/*/*.ts', { eager: true, import: 'default' });
const byId = new Map(Object.entries(files).map(([path, x]) => {
  const [subject, file] = path.split('/').slice(-2);
  return [`${subject}-${file.slice(0, -3)}`, x];
}));
/** Subjects whose longer lessons are written. */
const DONE: string[] = ['Q', 'K', 'M', 'N', 'R', 'S', 'X', 'U', 'A', 'G', 'J', 'V', 'W', 'O', 'C', 'D', 'E', 'B', 'H', 'F', 'T'];
const needed = CONCEPTS.filter((c) => ROLES.some((r) => levelFor(c, [r.id]) >= 3 && depthFor(c, [r.id]) === 'working'));
const words = (s: string) => (s.match(/[A-Za-z0-9_'’]+/g) ?? []).length;

describe('longer lessons', () => {
  it('belong to a lesson that exists', () => expect([...byId.keys()].filter((id) => !conceptById.has(id))).toEqual([]));

  it('are written for every important lesson of the finished subjects', () => {
    expect(needed.filter((c) => DONE.includes(c.subject) && !byId.has(c.id)).map((c) => c.id)).toEqual([]);
  });

  it('load by subject in the app', async () => {
    for (const s of SUBJECTS) {
      const got = await loadDeep(s.id);
      expect([...got.keys()].sort()).toEqual([...byId.keys()].filter((id) => id.startsWith(`${s.id}-`)).sort());
    }
  });

  it('do not give away a test question by the length of the right answer', () => {
    const single = [...byId].flatMap(([id, x]) => (x.held.kind === 'choice' && x.held.answer.length === 1 ? [{ id, ex: x.held }] : []));
    const lengths = single.map(({ id, ex }) => ({ id, right: ex.options[ex.answer[0]].length, other: Math.max(...ex.options.filter((_, i) => i !== ex.answer[0]).map((o) => o.length)) }));
    expect(lengths.filter((l) => l.other < 0.9 * l.right).map((l) => l.id), 'a wrong answer as long as the right one').toEqual([]);
    expect(lengths.filter((l) => l.right > l.other).length / lengths.length, 'share where the right one is longest').toBeLessThanOrEqual(0.4);
  });

  for (const [id, x] of byId) {
    it(`${id} is complete`, () => {
      expect(words(x.teach), 'words of teaching text').toBeGreaterThanOrEqual(250);
      expect(words(x.teach), 'words of teaching text').toBeLessThanOrEqual(420);
      expect(x.example.code && x.example.output && x.example.output !== '__RUN__', 'example').toBeTruthy();
      expect(x.example.steps.length, 'steps').toBeGreaterThanOrEqual(2);
      expect(x.practice.length, 'practice').toBe(3);
      expect(['python', 'sql', 'sheet', 'choice'], 'the test question can be checked').toContain(x.held.kind);
      expect(x.interview.length, 'more interview questions').toBeGreaterThanOrEqual(2);
      for (const q of x.interview) expect(q.q && q.weak && q.strong && q.points.length >= 2, q.q).toBeTruthy();
      expect(x.interview.some((q) => (q.followups?.length ?? 0) >= 2), 'a follow-up chain').toBe(true);
      expect(x.checked.source && x.checked.date, 'checked').toBeTruthy();
    });
  }
});
