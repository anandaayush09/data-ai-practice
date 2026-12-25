import { d, r } from '../../schema';
export default d({
  teach: "**httpx** is a Python HTTP client with both a blocking and an `async` interface. In async services you use it so that waiting on one reply does not stop the others.\n\n### Reuse one client\nAn `AsyncClient` keeps connections open and reuses them. Creating a new client for every request throws that away and can exhaust sockets. Create one for the application and close it on shutdown.\n\n### Timeouts\nhttpx waits 5 seconds of inactivity by default. Set timeouts on purpose: short for connecting, longer for a slow model. Never turn them off on a request path.\n\n### Concurrency with a limit\n`asyncio.gather` runs many requests at once. Without a limit, a thousand URLs means a thousand connections and a rate limit. Use a **semaphore** to allow only a few at a time.\n\n### Errors\n`raise_for_status()` raises on 4xx and 5xx; without it a failed reply looks like any other. Separate **connection errors**, **timeouts** and **bad status codes**, because only some are worth retrying, and only safe or keyed requests.\n\n### Testing\nPass a `MockTransport`: a function that receives the request and returns a response. Your code runs unchanged with no network.\n\n### In a web service\nCreate the client when the application starts and close it when it stops, then hand it to routes as a dependency. Set the base address and shared headers once on the client. Log the address, status and duration of each call, but never the authorisation header. These habits make a slow or failing supplier visible in minutes rather than hours.\n\n### Common mistakes\n- Calling the blocking client inside `async def`.\n- One client per request.\n- Unlimited `gather`.\n- Reading `.json()` without checking the status.",
  example: { kind: "python", packages: ["httpx"],
      code: r`import httpx
def handler(request):
    if request.url.path == '/ok':
        return httpx.Response(200, json={'n': 1})
    return httpx.Response(404)

async with httpx.AsyncClient(transport=httpx.MockTransport(handler), base_url='http://api') as client:
    for path in ['/ok', '/missing']:
        r = await client.get(path)
        print(path, r.status_code, r.json() if r.is_success else 'no body')
    print('timeout:', client.timeout.read, 'seconds')`,
      output: "/ok 200 {'n': 1}\n/missing 404 no body\ntimeout: 5.0 seconds",
      steps: ["A function stands in for the remote server.", "One client is used for both requests.", "The status is checked before the body is read.", "The default timeout is five seconds."] },
  practice: [
    { kind: "choice", prompt: "Why share one AsyncClient across requests?",
      options: ["It reuses open connections, which saves time and avoids running out", "It makes every request run on a separate processor core of the server", "It retries each failed request for you until the server replies with 200", "It stores every response, so the same address is never fetched again"],
      answer: [0], why: "Connection pooling is the point." },
    { kind: "python", prompt: "Write `async def get_json(client, url)`: return the parsed JSON, `None` for a 404, and raise for any other error status.", packages: ["httpx"],
      starter: r`import httpx
async def get_json(client, url):
    r = await client.get(url)
    return r.json()`,
      solution: r`import httpx
async def get_json(client, url):
    r = await client.get(url)
    if r.status_code == 404:
        return None
    r.raise_for_status()
    return r.json()`,
      tests: r`def h(req):
    code = {'/a': 200, '/b': 404, '/c': 500}[req.url.path]
    return httpx.Response(code, json={'x': 1})
async with httpx.AsyncClient(transport=httpx.MockTransport(h), base_url='http://t') as c:
    assert await get_json(c, '/a') == {'x': 1}
    assert await get_json(c, '/b') is None
    try:
        await get_json(c, '/c')
        raise AssertionError('should raise')
    except httpx.HTTPStatusError:
        pass` },
    { kind: "python", prompt: "These calls run one after another although they are independent. Fix `fetch` so they run together and results keep their order.", bug: true,
      starter: r`import asyncio
async def fetch(ids, call):
    out = []
    for i in ids:
        out.append(await call(i))
    return out`,
      solution: r`import asyncio
async def fetch(ids, call):
    return list(await asyncio.gather(*(call(i) for i in ids)))`,
      tests: r`live = [0, 0]
async def call(i):
    live[0] += 1
    live[1] = max(live)
    await asyncio.sleep(0.01)
    live[0] -= 1
    return i * 2
assert await fetch([1, 2, 3], call) == [2, 4, 6]
assert live[1] == 3` },
  ],
  held: { kind: "python", prompt: "Write `async def limited(seconds, coro)`: await `coro`, returning `None` if it takes longer than `seconds`.",
      starter: r`import asyncio
async def limited(seconds, coro):
    return await coro`,
      solution: r`import asyncio
async def limited(seconds, coro):
    try:
        return await asyncio.wait_for(coro, seconds)
    except asyncio.TimeoutError:
        return None`,
      tests: r`assert await limited(1, asyncio.sleep(0, result=5)) == 5
assert await limited(0.01, asyncio.sleep(1, result=5)) is None` },
  interview: [
    { q: "You must call an API for 10,000 records. How do you do it well?",
      weak: "Use gather on all of them.",
      strong: "One shared async client, a semaphore matched to the rate limit, timeouts, backoff on 429 and 5xx, progress saved so a restart continues, and failures collected rather than stopping the run.",
      points: ["bounded concurrency", "retry with backoff", "resumable and failures recorded"],
      followups: [["The API returns 429 often.", "Lower the limit, respect the retry header and add a rate limiter rather than retrying harder."], ["The process dies at record 7,000.", "Results are written as they arrive with their ids, so the rerun skips finished ones."], ["Ten thousand tasks use too much memory.", "Feed a fixed number of workers from a queue instead of creating every task at once."]] },
    { q: "What timeouts would you set on a call to a model API?",
      weak: "No timeout, so it can finish.",
      strong: "A short connect timeout and a generous read timeout based on measured latency, plus an overall deadline for the user request. With streaming, the read timeout covers gaps between chunks.",
      points: ["separate connect and read", "overall deadline"] },
  ],
  checked: {"source": "HTTPX documentation: Async support and Timeouts", "url": "https://www.python-httpx.org/advanced/timeouts/", "date": "24 December 2026"},
});
