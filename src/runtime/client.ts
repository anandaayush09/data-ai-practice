// Runs code off the main thread. A worker that overruns or is stopped is thrown away.
import type { RunResult } from './pyrun';
import type { SqlResult } from './sqlrun';

function host<In, Out>(make: () => Worker, fail: (msg: string) => Out) {
  let worker: Worker | null = null;
  let abort: ((msg: string) => void) | null = null;
  const kill = () => { worker?.terminate(); worker = null; };
  return {
    stop: () => abort?.('Stopped.'),
    run(msg: In, limitMs: number): Promise<Out> {
      abort?.('Replaced by a newer run.');
      return new Promise((resolve) => {
        const w = (worker ??= make());
        let timer = 0;
        const done = (r: Out) => { clearTimeout(timer); abort = null; w.onmessage = w.onerror = null; resolve(r); };
        abort = (m) => { kill(); done(fail(m)); };
        // start-up gets a long allowance; the time limit starts once the engine is ready
        timer = window.setTimeout(() => abort?.('The engine took too long to start.'), 90000);
        w.onmessage = (e) => {
          if (e.data.ready) {
            clearTimeout(timer);
            timer = window.setTimeout(() => abort?.(`Stopped after ${limitMs / 1000} seconds. Look for an endless loop.`), limitMs);
          } else done(e.data.result);
        };
        w.onerror = (e) => abort?.(e.message || 'The engine crashed.');
        w.postMessage(msg);
      });
    },
  };
}

type PyMsg = { base: string; code: string; tests: string; packages: string[] };
type SqlMsg = { setup: string; user: string; solution: string; ordered?: boolean };

const py = host<PyMsg, RunResult>(
  () => new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' }),
  (error) => ({ ok: false, out: '', error }),
);
const sql = host<SqlMsg, SqlResult>(
  () => new Worker(new URL('./sql.worker.ts', import.meta.url), { type: 'module' }),
  (error) => ({ ok: false, error }),
);

export const pyBase = () => new URL('runtime/pyodide/', document.baseURI).href;
// importing a library for the first time can take well over ten seconds on a phone
export const runPy = (code: string, tests = '', packages: string[] = []) =>
  py.run({ base: pyBase(), code, tests, packages }, packages.length ? 60000 : 10000);
export const stopPy = py.stop;
export const runSql = (msg: SqlMsg) => sql.run(msg, 15000);
export const stopSql = sql.stop;
