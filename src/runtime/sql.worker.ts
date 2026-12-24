import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { checkSql } from './sqlrun';

let db: PGlite | null = null;

self.onmessage = async (e: MessageEvent<{ setup: string; user: string; solution: string; ordered?: boolean }>) => {
  const { setup, user, solution, ordered } = e.data;
  try {
    db ??= new PGlite({ extensions: { vector } });
    await db.waitReady;
    self.postMessage({ ready: true });
    self.postMessage({ result: await checkSql(db, setup, user, solution, ordered) });
  } catch (err) {
    db = null;
    self.postMessage({ result: { ok: false, error: (err as Error).message } });
  }
};
