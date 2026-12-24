import { loadPyodide, type PyodideAPI } from 'pyodide';
import { installStubs, runPython } from './pyrun';

let py: Promise<PyodideAPI> | null = null;

async function boot(indexURL: string) {
  const p = await loadPyodide({ indexURL });
  installStubs(p);
  return p;
}

self.onmessage = async (e: MessageEvent<{ base: string; code: string; tests: string; packages: string[] }>) => {
  const { base, code, tests, packages } = e.data;
  try {
    py ??= boot(base);
    const interpreter = await py;
    await interpreter.loadPackage(packages, { messageCallback: () => {} });
    self.postMessage({ ready: true });
    self.postMessage({ result: await runPython(interpreter, code, tests, packages) });
  } catch (err) {
    py = null;
    self.postMessage({ result: { ok: false, out: '', error: `Python could not start: ${(err as Error).message}. If you are offline, download it once from Settings.` } });
  }
};
