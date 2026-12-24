import { expect, it } from 'vitest';
import { GUIDES } from '../src/content/guides';

it('every written guide is complete and linked', () => {
  const written = GUIDES.filter((g) => g.what);
  expect(GUIDES.filter((g) => !g.what).map((g) => g.id)).toEqual([]);
  for (const g of written) {
    for (const k of ['what', 'cost', 'setup', 'task', 'expect', 'errors', 'shutdown', 'checked'] as const) expect(g[k], `${g.id} ${k}`).toBeTruthy();
    expect(g.link, g.id).toMatch(/^https:\/\//);
  }
});
