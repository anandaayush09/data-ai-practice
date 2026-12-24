// Shared checks: every lesson is complete for its depth, and every exercise behaves in the real checker.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPyodide, type PyodideAPI } from 'pyodide';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import init from '@ironcalc/wasm';
import { CONCEPTS } from '../src/content';
import type { Deep, Depth, Example, Exercise } from '../src/content/schema';
import { evaluate, sqlFor } from '../src/runtime/context';
import { installStubs, runPython } from '../src/runtime/pyrun';
import { checkSql, query } from '../src/runtime/sqlrun';
import { calculate, checkSheet } from '../src/runtime/sheetrun';

const csv = (name: string) => fs.readFileSync(new URL(`../public/practice-files/${name}`, import.meta.url), 'utf8');

// Every expected total is worked out twice, in SQL and in pandas.
async function checkFiles(py: PyodideAPI, db: PGlite, ex: Exercise & { kind: 'file' }, at: string) {
  await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await py.loadPackage('pandas');
  for (const file of ex.files) {
    const text = csv(file);
    py.FS.writeFile(file, text);
    const [head, ...lines] = text.trim().split(/\r?\n/);
    const table = file.replace('.csv', '').replace(/-/g, '_');
    const columns = head.split(',');
    await db.exec(`CREATE TABLE ${table} (${columns.map((c) => `${c} text`).join(', ')})`);
    const rows = lines.map((l) => `(${l.split(',').map((v) => (v === '' ? 'NULL' : `'${v.replace(/'/g, "''")}'`)).join(',')})`);
    await db.exec(`INSERT INTO ${table} VALUES ${rows.join(',')}`);
  }
  for (const check of ex.checks) {
    const sql = await db.query<Record<string, unknown>>(check.sql);
    const fromSql = Number(Object.values(sql.rows[0])[0]);
    const fromPandas = Number(py.runPython(`import pandas as pd\n${check.pandas}`));
    expect(fromSql, `${at} SQL: ${check.ask}`).toBeCloseTo(Number(check.expect), 0);
    expect(fromPandas, `${at} pandas: ${check.ask}`).toBeCloseTo(Number(check.expect), 0);
  }
}

// The explorer and the SQL it shows must give the same number for every slicer choice.
async function checkExplore(db: PGlite, ex: Exercise & { kind: 'explore' }, at: string) {
  await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await db.exec(`CREATE TABLE sales (${ex.columns.map((c, i) => `${c} ${i === ex.columns.length - 1 ? 'numeric' : 'text'}`).join(', ')})`);
  await db.exec(`INSERT INTO sales VALUES ${ex.rows.map((r) => `(${r.map((v) => `'${v}'`).join(',')})`).join(',')}`);
  let combos: Record<string, string>[] = [{}];
  for (const col of ex.slicers) {
    const values = ['', ...new Set(ex.rows.map((r) => r[ex.columns.indexOf(col)]))];
    combos = combos.flatMap((f) => values.map((v) => ({ ...f, [col]: v })));
  }
  for (const m of ex.measures) for (const f of combos) {
    const sql = await db.query<{ value: unknown }>(sqlFor(ex.columns, f, m));
    expect(Number(sql.rows[0]?.value ?? 0), `${at} ${m.name} ${JSON.stringify(f)}`).toBeCloseTo(evaluate(ex.columns, ex.rows, f, m).value, 1);
  }
}

async function checkExercise(py: PyodideAPI, db: PGlite, ex: Exercise, at: string) {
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
  else if (ex.kind === 'file') await checkFiles(py, db, ex, at);
  else if (ex.kind === 'explore') await checkExplore(db, ex, at);
}

/** What a worked example really prints. */
async function runExample(py: PyodideAPI, db: PGlite, ex: Example): Promise<string> {
  if (ex.kind === 'python') {
    const res = await runPython(py, ex.code, '', ex.packages);
    expect(res.error, 'example code').toBeUndefined();
    return res.out.trim();
  }
  if (ex.kind === 'sql') {
    const table = await query(db, ex.setup, ex.code);
    return [table.columns, ...table.rows].map((r) => r.join(' | ')).join('\n');
  }
  if (ex.kind === 'sheet') {
    const inputs = Object.fromEntries(ex.code.trim().split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
    const value = calculate(ex.data, inputs);
    return Object.keys(inputs).map((cell) => `${cell}: ${value(cell)}`).join('\n');
  }
  return ex.output;
}

const deepFiles = import.meta.glob<Deep>('../src/content/deep/*/*.ts', { eager: true, import: 'default' });
const PENDING = 'output: "__RUN__"';

export function testSubject(subject: string) {
  const list = CONCEPTS.filter((c) => c.subject === subject);
  const deep = Object.entries(deepFiles).filter(([path]) => path.startsWith(`../src/content/deep/${subject}/`));
  const all = deep.flatMap(([, x]) => [...x.practice, x.held]);
  const kinds = new Set<string>([...list.flatMap((c) => c.practice?.map((e) => e.kind) ?? []), ...all.map((e) => e.kind), ...deep.map(([, x]) => x.example.kind)]);
  let py: PyodideAPI;
  let db: PGlite;

  describe(`subject ${subject}`, () => {
    beforeAll(async () => {
      if (kinds.has('python') || kinds.has('file')) {
        py = await loadPyodide({ indexURL: fileURLToPath(new URL('../public/runtime/pyodide/', import.meta.url)) });
        installStubs(py);
      }
      if (kinds.has('sql') || kinds.has('file') || kinds.has('explore')) db = new PGlite({ extensions: { vector } });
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
        for (const [i, ex] of (c.practice ?? []).entries()) await checkExercise(py, db, ex, `exercise ${i + 1}`);
      }, 180000);
    }

    for (const [path, x] of deep) {
      it(`deep ${path.slice(path.lastIndexOf('/') + 1, -3)}`, async () => {
        const got = await runExample(py, db, x.example);
        expect(got, 'example prints something').toBeTruthy();
        // FILL=1 writes the real output into a lesson that is still waiting for it
        const file = fileURLToPath(new URL(path, import.meta.url));
        const source = fs.readFileSync(file, 'utf8');
        if (process.env.FILL && source.includes(PENDING)) {
          fs.writeFileSync(file, source.replace(PENDING, () => `output: ${JSON.stringify(got)}`));
          console.log(`--- ${subject}/${path.slice(path.lastIndexOf('/') + 1, -3)}\n${got}`);
        } else expect(x.example.output, 'example output').toBe(got);
        for (const [i, ex] of [...x.practice, x.held].entries()) await checkExercise(py, db, ex, `deep exercise ${i + 1}`);
      }, 180000);
    }
  });
}
