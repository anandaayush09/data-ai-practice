import { describe, it, expect } from 'vitest';
// @ts-expect-error plain script without types
import { problems } from '../scripts/check-daily.mjs';

const q = { q: 'What is a join?', strong: 'It combines rows.', source: { url: 'https://example.com/a', title: 'A', date: '2026-12-01', kind: 'guide' } };
const file = (x: unknown) => JSON.stringify({ slots: { morning: [x], noon: [x], evening: [x], night: [x] } });

describe('daily file check', () => {
  it('accepts a good file', () => expect(problems('2026-12-24.json', file(q))).toEqual([]));
  it('rejects broken files', () => {
    for (const [name, raw] of [
      ['today.json', file(q)],
      ['2026-12-24.json', '{'],
      ['2026-12-24.json', JSON.stringify({ slots: { morning: [q] } })],
      ['2026-12-24.json', file({ ...q, strong: '' })],
      ['2026-12-24.json', file({ ...q, source: { ...q.source, url: 'javascript:alert(1)' } })],
      ['2026-12-24.json', file({ ...q, followups: [1] })],
    ]) expect(problems(name, raw).length, raw.slice(0, 80)).toBeGreaterThan(0);
  });
});
