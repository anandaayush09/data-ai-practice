import { d, r } from '../../schema';
export default d({
  teach: "**Middleware** wraps every request: code before it reaches the route, then code after the route has produced a response.\n\n### What belongs there\nThings that apply to all requests: a request id, timing, logging, security headers, CORS, rate limiting and compression. Rules about one route or one user's rights belong in dependencies or the service code.\n\n### Order\nMiddleware forms layers. The one added **last** is the **outermost**: it sees the request first and the response last. Order matters: logging outside error handling records failures; authentication before rate limiting lets you limit per user.\n\n### CORS\nCORS is a browser rule. It decides which web origins may read your responses from a page. It is not authentication: a script or server can call your API without it. Allow named origins, and avoid allowing every origin together with credentials.\n\n### Care\n- Middleware runs on every request, so keep it fast and non-blocking.\n- Do not log authorisation headers, cookies or personal data.\n- Reading the body in middleware can consume it or hold large uploads in memory.\n- Let errors be logged and turned into a clean 500, not swallowed.\n\n### Writing one\nIn FastAPI, decorate an async function with `@app.middleware('http')`. It receives the request and `call_next`. Do the work before, await `call_next`, then change the response and return it. Keep state for one request on `request.state`, not in a global, because many requests run at once. Test it through the app, including a request that fails.\n\n### Common mistakes\n- Business logic in middleware.\n- Believing CORS protects the API.\n- Logging whole headers.\n- A blocking call that slows every endpoint.",
  example: { kind: "python", packages: ["fastapi", "httpx"],
      code: r`import httpx
from fastapi import FastAPI
app = FastAPI()
trail = []

@app.middleware('http')
async def inner(request, call_next):
    trail.append('inner in')
    response = await call_next(request)
    trail.append('inner out')
    return response

@app.middleware('http')
async def outer(request, call_next):
    trail.append('outer in')
    response = await call_next(request)
    trail.append('outer out')
    return response

@app.get('/')
async def home():
    trail.append('route')
    return {}

async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    await c.get('/')
print(' > '.join(trail))`,
      output: "outer in > inner in > route > inner out > outer out",
      steps: ["Two layers are added, inner first.", "The one added last sees the request first.", "The route runs in the middle.", "The response passes out through the layers in reverse."] },
  practice: [
    { kind: "choice", prompt: "Which task fits middleware best?",
      options: ["Giving each request an id and recording how long it took to answer", "Checking that this user owns the particular order being cancelled", "Calculating the discount that applies to the items in one basket", "Loading the product that is named in the path of a single route"],
      answer: [0], why: "It applies to every request." },
    { kind: "python", prompt: "Add middleware that sets header `x-ms` to the whole number of milliseconds the request took.", packages: ["fastapi", "httpx"],
      starter: r`import time
from fastapi import FastAPI
app = FastAPI()

@app.get('/')
async def home():
    return {}`,
      solution: r`import time
from fastapi import FastAPI
app = FastAPI()

@app.get('/')
async def home():
    return {}

@app.middleware('http')
async def timing(request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    response.headers['x-ms'] = str(int((time.perf_counter() - start) * 1000))
    return response`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    r = await c.get('/')
    assert int(r.headers['x-ms']) >= 0` },
    { kind: "python", prompt: "Access tokens are appearing in the logs. Fix `loggable` to mask `authorization` and `cookie`, whatever their case.", bug: true,
      starter: r`def loggable(headers):
    return dict(headers)`,
      solution: r`def loggable(headers):
    secret = {'authorization', 'cookie'}
    return {k: '***' if k.lower() in secret else v for k, v in headers.items()}`,
      tests: r`h = {'Authorization': 'Bearer t', 'cookie': 'a=1', 'accept': 'json'}
assert loggable(h) == {'Authorization': '***', 'cookie': '***', 'accept': 'json'}
assert h['Authorization'] == 'Bearer t'` },
  ],
  held: { kind: "python", prompt: "Write `allow(log, user, now, limit, window)`: `log` maps user to request times. Drop times older than `window`; if fewer than `limit` remain, record `now` and return True.",
      starter: r`def allow(log, user, now, limit, window):
    return True`,
      solution: r`def allow(log, user, now, limit, window):
    recent = [t for t in log.get(user, []) if now - t < window]
    ok = len(recent) < limit
    if ok:
        recent.append(now)
    log[user] = recent
    return ok`,
      tests: r`log = {}
assert allow(log, 'a', 0, 2, 10)
assert allow(log, 'a', 1, 2, 10)
assert not allow(log, 'a', 2, 2, 10)
assert allow(log, 'b', 2, 2, 10)
assert allow(log, 'a', 10, 2, 10)` },
  interview: [
    { q: "What would you put in middleware for a model-backed API?",
      weak: "All the business logic.",
      strong: "A request id, timing and structured logging with secrets masked, CORS for the web client, size limits and rate limiting. Authorisation per resource stays in dependencies.",
      points: ["cross-cutting concerns", "mask secrets", "authorisation elsewhere"],
      followups: [["Rate limit counters with four servers?", "Keep them in a shared store such as Redis, or limits are four times what you intended."], ["A response is streamed. What breaks?", "Timing may stop at the first byte and reading the body would buffer it, so measure the end of the stream separately."], ["Is CORS your security?", "No. It only limits which pages in a browser can read responses; the API still needs authentication."]] },
    { q: "Why does the order of middleware matter?",
      weak: "It does not.",
      strong: "Each wraps the ones inside it, so it decides what gets logged, whether rejected requests are counted and which layer sees errors.",
      points: ["layers wrap each other", "affects logging and limits"] },
  ],
  checked: {"source": "FastAPI documentation: Middleware", "url": "https://fastapi.tiangolo.com/tutorial/middleware/", "date": "24 December 2026"},
});
