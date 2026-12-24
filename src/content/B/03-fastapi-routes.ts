import { c, r } from '../schema';
export default c({
  title: "FastAPI routes",
  depth: "working",
  understand: {
    what: "Functions mapped to paths, with parameters and bodies declared by type hints and checked automatically.",
    why: "Validation and API docs come from the same code.",
    how: "Path, query and body parameters follow from the signature; raise `HTTPException` for errors; set `response_model` and status codes.",
    when: "Serving models and building Python APIs.",
    alternatives: "Flask, Django.",
    misleads: "A blocking call inside `async def` stalls every request. Use `def` or an async library.",
    code: r`@app.post("/items", status_code=201)
async def create(item: Item) -> Item: ...`,
  },
  practice: [
    { kind: "python", packages: ["fastapi", "httpx"], prompt: "Add `GET /notes/{note_id}` to the app: return the note as JSON, or 404 when missing.",
      starter: r`from fastapi import FastAPI, HTTPException
app = FastAPI()
NOTES = {1: "buy milk"}`,
      solution: r`from fastapi import FastAPI, HTTPException
app = FastAPI()
NOTES = {1: "buy milk"}

@app.get("/notes/{note_id}")
async def read(note_id: int):
    if note_id not in NOTES:
        raise HTTPException(404, "not found")
    return {"id": note_id, "text": NOTES[note_id]}`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://t") as c:
    assert (await c.get("/notes/1")).json() == {"id": 1, "text": "buy milk"}
    assert (await c.get("/notes/9")).status_code == 404
    assert (await c.get("/notes/abc")).status_code == 422` },
  ],
  interview: [{ q: "When do you use `def` rather than `async def` in FastAPI?", weak: "async is always faster.",
    strong: "`def` when the work uses blocking libraries, since FastAPI runs it in a thread pool; `async def` when everything inside is awaitable. A blocking call inside async def freezes the event loop.",
    points: ["thread pool for def", "do not block the loop"] }],
  apply: [["Banking", "A scoring endpoint."], ["Voice agents", "Webhooks for call events."], ["Healthcare", "A validated intake API."]],
  cards: [["What status for failed validation?", "422."], ["Where do API docs come from?", "The route signatures and models."]],
  more: "FastAPI documentation: Tutorial.",
});
