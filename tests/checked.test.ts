import { describe, it, expect } from 'vitest';
import { CONCEPTS } from '../src/content';
import { CHECKED } from '../src/content/checked';

const long = new Set(Object.keys(import.meta.glob('../src/content/deep/*/*.ts')).map((path) => {
  const [subject, file] = path.split('/').slice(-2);
  return `${subject}-${file.slice(0, -3)}`;
}));

describe('source and date', () => {
  it('are recorded for every lesson that has no longer part, and for nothing else', () => {
    expect(Object.keys(CHECKED).sort()).toEqual(CONCEPTS.map((c) => c.id).filter((id) => !long.has(id)).sort());
  });

  it('name a source and a full date, with a web address where there is one', () => {
    for (const [id, x] of Object.entries(CHECKED)) {
      expect(x.source.length, id).toBeGreaterThan(10);
      expect(x.date, id).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
      if (x.url) expect(x.url, id).toMatch(/^https:\/\//);
    }
  });
});
