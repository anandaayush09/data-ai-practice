// One-off: resolves Python packages in Pyodide and writes scripts/python-lock.json.
// Re-run only when adding or upgrading a package.
import { loadPyodide } from 'pyodide';
import fs from 'node:fs';

const cache = new URL('../node_modules/.cache/pyodide-lock/', import.meta.url);
fs.mkdirSync(cache, { recursive: true });
const py = await loadPyodide({ packageCacheDir: cache.pathname.slice(1), stdout: () => {} });
await py.loadPackage(['micropip', 'numpy', 'scipy', 'pydantic', 'pytest', 'httpx', 'fastapi',
  'pandas', 'scikit-learn', 'statsmodels', 'duckdb', 'polars', 'lightgbm', 'xgboost',
  'matplotlib', 'sqlalchemy'], { messageCallback: () => {} });

await py.runPythonAsync(`
import micropip
for name in ("orjson", "meteorjson", "ormsgpack"):
    pass
micropip.add_mock_package("meteorjson", "99.0.0")
micropip.add_mock_package("ormsgpack", "99.0.0")
micropip.add_mock_package("orjson", "99.0.0")
for extra in ("certifi", "idna"):
    try:
        micropip.uninstall(extra)
    except Exception:
        pass
await micropip.install(["langgraph==1.3.6", "mcp==2.4.1", "fakeredis", "mongomock", "celery", "openpyxl", "certifi", "idna"])
`);
const lock = JSON.parse(await py.runPythonAsync('micropip.freeze()'));
// cryptography crashes under WebAssembly here; pyrun.ts supplies the few names MCP imports.
const mocks = ['meteorjson', 'ormsgpack', 'orjson', 'cryptography'];
for (const m of mocks) delete lock.packages[m];
for (const p of Object.values(lock.packages)) p.depends = (p.depends || []).filter((d) => !mocks.includes(d));
fs.writeFileSync(new URL('./python-lock.json', import.meta.url), JSON.stringify(lock));
const pypi = Object.values(lock.packages).filter((p) => /^https?:/.test(p.file_name));
console.log('packages', Object.keys(lock.packages).length, 'from PyPI', pypi.length);
console.log(pypi.map((p) => `${p.name} ${p.version}`).join(', '));
