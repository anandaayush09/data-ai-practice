// SQL checker shared by the app and the content tests. Each run starts from an empty schema.
import type { PGlite, Results } from '@electric-sql/pglite';

export interface Table { columns: string[]; rows: string[][] }
export interface SqlResult { ok: boolean; table?: Table; error?: string; message?: string }

// Dates and timestamps stay as the database wrote them: a JavaScript Date would shift them by the device's time zone.
const asText = (x: string) => x;
const parsers = { 1082: asText, 1114: asText, 1184: asText }; // date, timestamp, timestamptz

const show = (v: unknown): string => {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'object') return JSON.stringify(v);
  const s = String(v);
  if (/^\d{4}-\d\d-\d\d \d\d:/.test(s)) return s.replace(/\.\d+/, '').replace(/\+00$/, '').replace(/ 00:00:00$/, '');
  return /^-?\d+\.\d+$/.test(s) ? String(Math.round(Number(s) * 1e4) / 1e4) : s;
};

export async function query(db: PGlite, setup: string, sql: string): Promise<Table> {
  await db.exec('ROLLBACK; DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; SET search_path TO public; SET TIME ZONE \'UTC\';');
  await db.exec(setup);
  const results = await db.exec(sql, { rowMode: 'array', parsers });
  const last = [...results].reverse().find((r: Results) => r.fields.length) as Results | undefined;
  if (!last) return { columns: [], rows: [] };
  return {
    columns: last.fields.map((f) => f.name),
    rows: (last.rows as unknown as unknown[][]).map((r) => r.map(show)),
  };
}

export function sameTable(a: Table, b: Table, ordered = false): string | null {
  if (a.columns.length !== b.columns.length) return `Expected ${b.columns.length} column${b.columns.length === 1 ? "" : "s"}, got ${a.columns.length}.`;
  if (a.rows.length !== b.rows.length) return `Expected ${b.rows.length} row${b.rows.length === 1 ? "" : "s"}, got ${a.rows.length}.`;
  const key = (t: Table) => {
    const rows = t.rows.map((r) => JSON.stringify(r));
    return JSON.stringify(ordered ? rows : rows.sort());
  };
  if (key(a) !== key(b)) return ordered ? 'Values or row order differ.' : 'Values differ.';
  return null;
}

export async function checkSql(db: PGlite, setup: string, user: string, solution: string, ordered?: boolean): Promise<SqlResult> {
  const expected = await query(db, setup, solution);
  try {
    const table = await query(db, setup, user);
    const message = sameTable(table, expected, ordered);
    return { ok: !message, table, message: message ?? undefined };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
