import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPyodide } from 'pyodide';
import { PGlite } from '@electric-sql/pglite';
import init from '@ironcalc/wasm';
import { installStubs, runPython } from '../src/runtime/pyrun';
import { checkSql } from '../src/runtime/sqlrun';
import { checkSheet } from '../src/runtime/sheetrun';

const dir = fileURLToPath(new URL('../public/runtime/pyodide/', import.meta.url));

describe('runtimes', () => {
  it('python: core, fastapi, langgraph, mcp, science libraries', async () => {
    const py = await loadPyodide({ indexURL: dir });
    installStubs(py);
    const cases: [string[], string][] = [
      [[], 'assert 2 + 2 == 4'],
      [['pydantic', 'pytest'], 'from pydantic import BaseModel\nimport pytest'],
      [['fastapi', 'httpx'], `from fastapi import FastAPI
import httpx
app = FastAPI()
@app.get("/h")
def h(): return {"ok": True}
async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://t") as cl:
    r = await cl.get("/h")
assert r.json() == {"ok": True}`],
      [['langgraph'], `from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt, Command
class S(TypedDict):
    n: int
def ask(s): return {"n": s["n"] + interrupt("ok?")}
g = StateGraph(S)
g.add_node("ask", ask)
g.add_edge(START, "ask")
g.add_edge("ask", END)
app = g.compile(checkpointer=InMemorySaver())
cfg = {"configurable": {"thread_id": "1"}}
app.invoke({"n": 1}, cfg)
assert app.invoke(Command(resume=2), cfg)["n"] == 3`],
      [['mcp'], `from mcp.server.mcpserver import MCPServer
s = MCPServer("t")
@s.tool()
def add(a: int, b: int) -> int:
    "Add two numbers"
    return a + b
assert [t.name for t in await s.list_tools()] == ["add"]`],
      [['numpy', 'scipy', 'pandas', 'scikit-learn', 'statsmodels', 'duckdb', 'polars', 'lightgbm', 'xgboost'],
        `import numpy, scipy.stats, pandas, sklearn.linear_model, statsmodels.api, duckdb, polars, lightgbm, xgboost
assert duckdb.sql("select 1").fetchone()[0] == 1`],
    ];
    for (const [pkgs, code] of cases) {
      const r = await runPython(py, code, '', pkgs);
      expect(r.error, `${pkgs.join(',')}`).toBeUndefined();
    }
  }, 240000);

  it('sql: right and wrong answers', async () => {
    const db = new PGlite();
    const setup = 'CREATE TABLE t(a int, d date); INSERT INTO t VALUES (1, \'2026-01-02\'),(2, NULL);';
    expect((await checkSql(db, setup, 'select sum(a) from t', 'select 3')).ok).toBe(true);
    expect((await checkSql(db, setup, 'select a from t', 'select sum(a) from t')).ok).toBe(false);
    expect((await checkSql(db, setup, 'select nope', 'select 1')).error).toContain('nope');
    await db.close();
  }, 60000);

  it('sheet: formulas are calculated and typed numbers rejected', async () => {
    await init({ module_or_path: fs.readFileSync(new URL('../node_modules/@ironcalc/wasm/wasm_bg.wasm', import.meta.url)) });
    const data = [['City', 'Sales'], ['Pune', '10'], ['Delhi', '5'], ['Pune', '7']];
    const answers = { D1: { expect: '17' } };
    expect(checkSheet(data, { D1: '=SUMIFS(B2:B4,A2:A4,"Pune")' }, answers)[0].problem).toBeNull();
    expect(checkSheet(data, { D1: '17' }, answers)[0].problem).toContain('formula');
  });
});
