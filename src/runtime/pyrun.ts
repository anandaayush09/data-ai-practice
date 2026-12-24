// Python checker shared by the browser worker and the content tests.
import type { PyodideAPI } from 'pyodide';

export interface RunResult { ok: boolean; out: string; error?: string }

const STUBS: Record<string, string> = {
  meteorjson: `import json
class JSONDecodeError(ValueError): pass
class JSONEncodeError(TypeError): pass
class Fragment:
    def __init__(self, v): self.v = v
def dumps(o, default=None, option=None): return json.dumps(o, default=default or str).encode()
def loads(s): return json.loads(s)
def __getattr__(n):
    if n.startswith('OPT_'): return 0
    raise AttributeError(n)
`,
  ormsgpack: `import pickle
class MsgpackEncodeError(TypeError): pass
class MsgpackDecodeError(ValueError): pass
class Ext:
    def __init__(self, tag, data): self.tag, self.data = tag, data
def packb(o, default=None, option=None): return pickle.dumps(o)
def unpackb(b, ext_hook=None, option=None): return pickle.loads(b)
def __getattr__(n):
    if n.startswith('OPT_'): return 0
    raise AttributeError(n)
`,
};

// MCP imports these at start-up but the lessons never encrypt anything.
const unavailable = (names: string[]) => names.map((n) => `class ${n}(Exception): pass`).join('\n') + '\n';
const FILES: Record<string, string> = {
  'cryptography/__init__.py': '',
  'cryptography/exceptions.py': unavailable(['InvalidTag', 'InvalidSignature', 'UnsupportedAlgorithm']),
  'cryptography/x509.py': "raise ModuleNotFoundError('cryptography is not available in the browser')\n",
  'cryptography/hazmat/__init__.py': '',
  'cryptography/hazmat/primitives/__init__.py': '',
  'cryptography/hazmat/primitives/hashes.py': 'class SHA256: pass\n',
  'cryptography/hazmat/primitives/ciphers/__init__.py': '',
  // Stand-in only: it tags data so tampering is noticed, but does not encrypt.
  'cryptography/hazmat/primitives/ciphers/aead.py': `import hmac
from cryptography.exceptions import InvalidTag
class AESGCM:
    def __init__(self, key): self.key = key
    def _tag(self, nonce, data, aad): return hmac.new(self.key, nonce + data + (aad or b''), 'sha256').digest()
    def encrypt(self, nonce, data, aad): return data + self._tag(nonce, data, aad)
    def decrypt(self, nonce, data, aad):
        if not hmac.compare_digest(data[-32:], self._tag(nonce, data[:-32], aad)): raise InvalidTag()
        return data[:-32]
`,
  'cryptography/hazmat/primitives/kdf/__init__.py': '',
  'cryptography/hazmat/primitives/kdf/hkdf.py': `import hashlib
class HKDF:
    def __init__(self, **kw): self.kw = kw
    def derive(self, data): return hashlib.sha256((self.kw.get('info') or b'') + data).digest()
`,
};

// Browsers cannot start threads, so FastAPI's thread pool runs inline.
const PRELUDE: Record<string, string> = {
  fastapi: `import anyio.to_thread
async def _inline(func, *args, **kw): return func(*args)
anyio.to_thread.run_sync = _inline`,
};

export function installStubs(py: PyodideAPI) {
  const files = { ...FILES };
  for (const [name, src] of Object.entries(STUBS)) files[`${name}/__init__.py`] = src;
  for (const [path, src] of Object.entries(files)) {
    py.FS.mkdirTree(`/stubs/${path.slice(0, path.lastIndexOf('/'))}`);
    py.FS.writeFile(`/stubs/${path}`, src);
  }
  py.runPython(`import sys; sys.path.append('/stubs')
import warnings
# a library's own notice about this Python version; learners cannot act on it
warnings.filterwarnings('ignore', message='Core Pydantic V1')
# No threads in the browser: thread pools run each job immediately.
import concurrent.futures
def _submit(self, fn, *args, **kwargs):
    f = concurrent.futures.Future()
    try:
        f.set_result(fn(*args, **kwargs))
    except BaseException as e:
        f.set_exception(e)
    return f
concurrent.futures.ThreadPoolExecutor.submit = _submit`);
}

export async function runPython(py: PyodideAPI, code: string, tests = '', packages: string[] = []): Promise<RunResult> {
  let out = '';
  py.setStdout({ batched: (s) => (out += s + '\n') });
  py.setStderr({ batched: (s) => (out += s + '\n') });
  try {
    if (packages.length) await py.loadPackage(packages, { messageCallback: () => {}, errorCallback: () => {} });
    for (const p of packages) if (PRELUDE[p]) await py.runPythonAsync(PRELUDE[p]);
    const globals = py.globals.get('dict')();
    globals.set('__name__', '__main__');
    try {
      await py.runPythonAsync(code, { globals });
      if (tests) await py.runPythonAsync(tests, { globals });
    } finally {
      globals.destroy();
    }
    return { ok: true, out };
  } catch (e) {
    // keep the part of the traceback that points at the learner's code
    const text = String((e as Error).message ?? e);
    const i = text.lastIndexOf('File "<exec>"');
    return { ok: false, out, error: i >= 0 ? text.slice(i) : text.slice(-1500) };
  }
}
