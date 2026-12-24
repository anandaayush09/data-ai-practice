// Puts Pyodide and the pinned Python wheels in public/runtime/ (not committed), hash-checked.
import fs from 'node:fs';
import crypto from 'node:crypto';

export const ROOTS = ['numpy', 'scipy', 'pydantic', 'pytest', 'httpx', 'fastapi', 'langgraph', 'mcp',
  'pandas', 'scikit-learn', 'statsmodels', 'duckdb', 'polars', 'lightgbm', 'xgboost', 'matplotlib',
  'fakeredis', 'mongomock', 'celery', 'openpyxl', 'sqlalchemy'];

const at = (p) => new URL(`../${p}`, import.meta.url);
const out = at('public/runtime/pyodide/');
fs.mkdirSync(out, { recursive: true });

const lock = JSON.parse(fs.readFileSync(at('scripts/python-lock.json')));
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip']) {
  fs.copyFileSync(at(`node_modules/pyodide/${f}`), new URL(f, out));
}

const norm = (n) => n.toLowerCase().replace(/[_.]/g, '-');
const byName = new Map(Object.entries(lock.packages).map(([k, v]) => [norm(k), [k, v]]));
const wanted = new Map();
const add = (name) => {
  const hit = byName.get(norm(name));
  if (!hit) throw new Error(`not in lock: ${name}`);
  if (wanted.has(hit[0])) return;
  wanted.set(hit[0], hit[1]);
  hit[1].depends.forEach(add);
};
ROOTS.forEach(add);

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const version = JSON.parse(fs.readFileSync(at('node_modules/pyodide/package.json'))).version;
let bytes = 0;
async function get(pkg) {
  const url = /^https?:/.test(pkg.file_name) ? pkg.file_name
    : `https://cdn.jsdelivr.net/pyodide/v${version}/full/${pkg.file_name}`;
  const file = new URL(url.split('/').pop(), out);
  let data = fs.existsSync(file) ? fs.readFileSync(file) : null;
  if (!data || sha(data) !== pkg.sha256) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    data = Buffer.from(await res.arrayBuffer());
    if (sha(data) !== pkg.sha256) throw new Error(`hash mismatch: ${url}`);
    fs.writeFileSync(file, data);
  }
  bytes += data.length;
}
const queue = [...wanted.values()];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await get(queue.pop()); }));

const local = { ...lock, packages: {} };
for (const [k, v] of wanted) local.packages[k] = { ...v, file_name: v.file_name.split('/').pop() };
fs.writeFileSync(new URL('pyodide-lock.json', out), JSON.stringify(local));
console.log(`${wanted.size} packages, ${(bytes / 1e6).toFixed(1)} MB`);
