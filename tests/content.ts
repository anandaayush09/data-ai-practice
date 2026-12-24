// Shared checks: every lesson is complete for its depth, and every exercise behaves in the real checker.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPyodide, type PyodideAPI } from 'pyodide';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import init from '@ironcalc/wasm';
import { CONCEPTS } from '../src/content';
import type { Depth } from '../src/content/schema';
import { installStubs, runPython } from '../src/runtime/pyrun';
import { checkSql, query } from '../src/runtime/sqlrun';
import { checkSheet } from '../src/runtime/sheetrun';

export function testSubject(subject: string) {
  const list = CONCEPTS.filter((c) => c.subject === subject);
  const kinds = new Set(list.flatMap((c) => c.practice?.map((e) => e.kind) ?? []));
  let py: PyodideAPI;
  let db: PGlite;

  describe(`subject ${subject}`, () => {
    beforeAll(async () => {
      if (kinds.has('python')) {
        py = await loadPyodide({ indexURL: fileURLToPath(new URL('../public/runtime/pyodide/', import.meta.url)) });
        installStubs(py);
      }
      if (kinds.has('sql')) db = new PGlite({ extensions: { vector } });
      if (kinds.has('sheet')) await init({ module_or_path: fs.readFileSync(new URL('../node_modules/@ironcalc/wasm/wasm_bg.wasm', import.meta.url)) });
    }, 120000);

    it('has lessons', () => expect(list.length).toBeGreaterThan(0));

    for (const c of list) {
      it(c.id, async () => {
        const depths = typeof c.depth === 'string' ? [c.depth] : (Object.values(c.depth) as Depth[]);
        const u = c.understand;
        expect(u.what, 'what').toBeTruthy();
        expect(c.interview.length, 'interview').toBeGreaterThan(0);
        for (const q of c.interview) expect(q.q && q.weak && q.strong && q.points.length, q.q).toBeTruthy();
        expect(c.cards.length, 'cards').toBeGreaterThanOrEqual(depths.includes('awareness') && depths.length === 1 ? 1 : 2);
        if (depths.some((d) => d !== 'awareness')) for (const k of ['why', 'when', 'misleads'] as const) expect(u[k], k).toBeTruthy();
        if (depths.includes('working')) {
          expect(u.how, 'how').toBeTruthy();
          if (subject !== 'M') {
            expect(c.practice?.length ?? 0, 'practice').toBeGreaterThan(0);
            expect(c.apply?.length ?? 0, 'apply').toBeGreaterThanOrEqual(3);
          }
        }
        for (const [i, ex] of (c.practice ?? []).entries()) {
          const at = `exercise ${i + 1}`;
          if (ex.kind === 'python') {
            const good = await runPython(py, ex.solution, ex.tests, ex.packages);
            expect(good.error, `${at} solution`).toBeUndefined();
            expect((await runPython(py, ex.starter, ex.tests, ex.packages)).ok, `${at} starter must fail`).toBe(false);
          } else if (ex.kind === 'sql') {
            expect((await query(db, ex.setup, ex.solution)).rows.length, `${at} solution returns rows`).toBeGreaterThan(0);
            expect((await checkSql(db, ex.setup, ex.solution, ex.solution, ex.ordered)).ok, `${at} solution`).toBe(true);
            expect((await checkSql(db, ex.setup, ex.starter, ex.solution, ex.ordered)).ok, `${at} starter must fail`).toBe(false);
          } else if (ex.kind === 'sheet') {
            const inputs = Object.fromEntries(Object.entries(ex.answers).map(([k, a]) => [k, a.solution]));
            expect(checkSheet(ex.data, inputs, ex.answers).map((r) => r.problem), at).toEqual(Object.keys(ex.answers).map(() => null));
          } else if (ex.kind === 'choice') {
            expect(ex.answer.length && ex.answer.every((a) => a >= 0 && a < ex.options.length), at).toBeTruthy();
            expect(ex.answer.length, `${at} not every option is right`).toBeLessThan(ex.options.length);
          } else if (ex.kind === 'case') expect(ex.steps.length, at).toBeGreaterThan(1);
        }
      }, 60000);
    }
  });
}
