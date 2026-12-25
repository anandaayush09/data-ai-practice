import { describe, it, expect } from 'vitest';
import { CONCEPTS } from '../src/content';
import type { Deep, Exercise } from '../src/content/schema';

const deep = import.meta.glob<Deep>('../src/content/deep/*/*.ts', { eager: true, import: 'default' });
const all: { id: string; ex: Extract<Exercise, { kind: 'choice' }> }[] = [];
const add = (id: string, ex: Exercise) => { if (ex.kind === 'choice') all.push({ id, ex }); };
for (const c of CONCEPTS) c.practice?.forEach((ex) => add(c.id, ex));
for (const [path, x] of Object.entries(deep)) x.practice.forEach((ex) => add(path, ex));

const lengths = all.map(({ id, ex }) => ({
  id,
  right: Math.max(...ex.answer.map((i) => ex.options[i].length)),
  wrong: Math.max(0, ...ex.options.filter((_, i) => !ex.answer.includes(i)).map((o) => o.length)),
}));

describe('practice choice questions', () => {
  it('have a wrong answer about as long as the right one', () =>
    expect(lengths.filter((l) => l.wrong && l.wrong < 0.9 * l.right).map((l) => l.id)).toEqual([]));

  it('do not usually have the right answer longest', () =>
    expect(lengths.filter((l) => l.right > l.wrong).length / lengths.length).toBeLessThanOrEqual(0.4));
});
