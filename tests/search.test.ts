import { describe, expect, it } from 'vitest';
import { buildIndex, distance, items, search } from '../src/search';

const index = buildIndex(items({ own1: { id: 'own1', title: 'Kalman filter', notes: 'state estimate', q: '', a: '', updated: 1 } }));
const top = (q: string, n = 5) => search(index, q).slice(0, n).map((r) => r.title.toLowerCase());

describe('search', () => {
  it('finds lessons by topic', () => {
    expect(top('leakage')[0]).toContain('leakage');
    expect(top('window function')[0]).toContain('window function');
  });
  it('forgives a spelling slip', () => {
    expect(top('leakge')[0]).toContain('leakage');
    expect(top('windw fucntion')[0]).toContain('window function');
  });
  it('covers guides, projects and own concepts', () => {
    const kinds = new Set(index.items.map((x) => x.kind));
    expect(kinds).toContain('Tool guide');
    expect(kinds).toContain('Project');
    expect(search(index, 'kalman')[0].href).toBe('#/own/own1');
  });
  it('gives nothing for nonsense or an empty box', () => {
    expect(search(index, 'zzzzqqqq')).toEqual([]);
    expect(search(index, '  ')).toEqual([]);
  });
  it('counts two swapped letters as one edit', () => {
    expect(distance('fucntion', 'function', 2)).toBe(1);
    expect(distance('cat', 'dog', 1)).toBeGreaterThan(1);
  });
});
