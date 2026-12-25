import { d, r } from '../../schema';
export default d({
  teach: "**FastAPI** maps paths to Python functions and uses type hints to read, check and document the inputs.\n\n### Where values come from\n- A name in the path, `/notes/{note_id}`, is a **path parameter**.\n- Other simple arguments are **query parameters**; a default makes them optional.\n- A Pydantic model argument is the **request body**.\n\nA value of the wrong type gets a 422 reply before your code runs.\n\n### Shaping the reply\nSet `status_code` for creation, raise `HTTPException` for expected failures and set a **response model**. The response model is also a safety net: fields not in it, such as a password hash, are removed.\n\n### Route order\nRoutes are matched in the order declared, so `/users/me` must come before `/users/{user_id}`, or `me` is read as an id.\n\n### async or def\nUse `async def` when everything inside can be awaited. A plain `def` route runs in a thread pool, which suits blocking libraries. A blocking call **inside** `async def` stalls every other request.\n\n### Testing\nCall the app in memory through a test client or httpx's ASGI transport. Test the success, the missing item and the invalid input.\n\n### Organising a larger app\nGroup related routes in an `APIRouter` with a shared prefix and include it in the app. Keep route functions thin: read the input, call a service function, return the result. The service function can then be tested without HTTP, and the same logic can be used by a background job. The generated pages at `/docs` let others try the API.\n\n### Common mistakes\n- Returning database objects with private fields.\n- `time.sleep` or a blocking driver inside `async def`.\n- No limit on list endpoints.\n- A catch-all route declared before specific ones.",
  example: { kind: "python", packages: ["fastapi", "httpx"],
      code: r`import httpx
from fastapi import FastAPI
app = FastAPI()

@app.get('/items/{item_id}')
async def read(item_id: int, verbose: bool = False):
    return {'id': item_id, 'verbose': verbose}

async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    for url in ['/items/7', '/items/7?verbose=true', '/items/seven']:
        r = await c.get(url)
        print(r.status_code, r.json() if r.status_code == 200 else r.json()['detail'][0]['msg'])`,
      output: "200 {'id': 7, 'verbose': False}\n200 {'id': 7, 'verbose': True}\n422 Input should be a valid integer, unable to parse string as an integer",
      steps: ["item_id comes from the path, verbose from the query.", "The app is called in memory, with no server.", "Text is converted to the declared types.", "A wrong type is refused with 422 before the function runs."] },
  practice: [
    { kind: "choice", prompt: "`/users/{user_id}` is declared before `/users/me`. What happens to a request for `/users/me`?",
      options: ["The first route takes it and tries to read the word me as a user id", "The more exact route wins, because FastAPI sorts routes by precision", "The server refuses to start, since the two paths are in conflict", "Both functions run and the reply from the second one is sent back"],
      answer: [0], why: "Matching follows declaration order." },
    { kind: "python", prompt: "Add `GET /items` with query parameters `q` (optional filter, contains) and `limit` (default 2, between 1 and 5).", packages: ["fastapi", "httpx"],
      starter: r`from fastapi import FastAPI, Query
app = FastAPI()
ITEMS = ['pen', 'pencil', 'ink', 'paper']`,
      solution: r`from fastapi import FastAPI, Query
app = FastAPI()
ITEMS = ['pen', 'pencil', 'ink', 'paper']

@app.get('/items')
async def items(q: str = '', limit: int = Query(2, ge=1, le=5)):
    return [i for i in ITEMS if q in i][:limit]`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    assert (await c.get('/items')).json() == ['pen', 'pencil']
    assert (await c.get('/items?q=p&limit=5')).json() == ['pen', 'pencil', 'paper']
    assert (await c.get('/items?limit=0')).status_code == 422
    assert (await c.get('/items?limit=6')).status_code == 422` },
    { kind: "python", prompt: "This endpoint returns the password hash. Fix it with a response model that exposes only `id` and `name`.", packages: ["fastapi", "httpx"], bug: true,
      starter: r`from fastapi import FastAPI
from pydantic import BaseModel
app = FastAPI()

@app.get('/me')
async def me():
    return {'id': 1, 'name': 'Asha', 'password_hash': 'x1'}`,
      solution: r`from fastapi import FastAPI
from pydantic import BaseModel
app = FastAPI()

class Me(BaseModel):
    id: int
    name: str

@app.get('/me', response_model=Me)
async def me():
    return {'id': 1, 'name': 'Asha', 'password_hash': 'x1'}`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    assert (await c.get('/me')).json() == {'id': 1, 'name': 'Asha'}` },
  ],
  held: { kind: "python", prompt: "Add `POST /tags/{name}`: reply 201 with `{\"name\": name}`, or 409 if it already exists.", packages: ["fastapi", "httpx"],
      starter: r`from fastapi import FastAPI, HTTPException
app = FastAPI()
TAGS = set()`,
      solution: r`from fastapi import FastAPI, HTTPException
app = FastAPI()
TAGS = set()

@app.post('/tags/{name}', status_code=201)
async def add(name: str):
    if name in TAGS:
        raise HTTPException(409, 'exists')
    TAGS.add(name)
    return {'name': name}`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    r = await c.post('/tags/new')
    assert r.status_code == 201 and r.json() == {'name': 'new'}
    assert (await c.post('/tags/new')).status_code == 409` },
  interview: [
    { q: "An endpoint is slow under load although each request is light. What do you check?",
      weak: "Add more servers.",
      strong: "Whether something blocks the event loop inside async def, such as a sync database driver, file work or a CPU-heavy step. I move it to def, an async library or a worker, then measure.",
      points: ["blocking call in async", "async driver or def or worker", "measure"],
      followups: [["How would you find it?", "Profile or log slow requests; with a blocked loop even trivial endpoints slow down at the same moment."], ["The work is CPU heavy.", "Threads will not help much in CPython; send it to separate processes or a task queue."], ["The database is the limit.", "Check the pool size, the query plan and indexes before adding app servers."]] },
    { q: "What does a response model give you?",
      weak: "Only documentation.",
      strong: "It validates and filters the output, so private fields do not leak, and it documents the contract for clients.",
      points: ["filters fields", "documents the contract"] },
  ],
  checked: {"source": "FastAPI documentation: Concurrency and async / await", "url": "https://fastapi.tiangolo.com/async/", "date": "24 December 2026"},
});
