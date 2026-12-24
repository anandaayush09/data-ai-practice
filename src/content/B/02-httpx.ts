import { c, r } from '../schema';
export default c({
  title: "Async HTTP with httpx",
  depth: "working",
  understand: {
    what: "Making many requests without blocking, with a shared `AsyncClient`, timeouts and limits.",
    why: "Model and service calls spend most of their time waiting.",
    how: "Reuse one client, set a timeout, bound concurrency with a semaphore, gather results, and handle errors per request.",
    when: "Calling several APIs at once.",
    alternatives: "requests in scripts; a queue for long work.",
    misleads: "Unlimited gather can flood the other service. A new client per call wastes connections.",
    code: r`async with httpx.AsyncClient(timeout=10) as client:
    r = await client.get(url); r.raise_for_status()`,
  },
  practice: [
    { kind: "python", packages: ["httpx"], prompt: "Write `fetch_all(client, urls, limit)` returning, in order, each response's JSON, or `None` for an error status. At most `limit` requests at once.",
      starter: r`import asyncio, httpx
async def fetch_all(client, urls, limit):
    return [(await client.get(u)).json() for u in urls]`,
      solution: r`import asyncio, httpx
async def fetch_all(client, urls, limit):
    sem = asyncio.Semaphore(limit)
    async def one(u):
        async with sem:
            r = await client.get(u)
        return r.json() if r.is_success else None
    return await asyncio.gather(*(one(u) for u in urls))`,
      tests: r`active = peak = 0
async def handler(req):
    global active, peak
    active += 1; peak = max(peak, active)
    await asyncio.sleep(0.01)
    active -= 1
    n = int(req.url.path[1:])
    return httpx.Response(500 if n == 2 else 200, json={"n": n})
async with httpx.AsyncClient(transport=httpx.MockTransport(handler), base_url="http://x") as client:
    out = await fetch_all(client, [f"/{i}" for i in range(6)], 3)
assert out == [{"n": 0}, {"n": 1}, None, {"n": 3}, {"n": 4}, {"n": 5}]
assert peak == 3` },
  ],
  interview: [{ q: "You must call an API for 1,000 items. How?", weak: "Loop and call one at a time.",
    strong: "Async with one client and bounded concurrency within the rate limit, timeouts, retries with backoff for transient errors, and record failures so they can be rerun.",
    points: ["bounded concurrency", "timeouts and backoff", "handle partial failure"] }],
  apply: [["Company knowledge search", "Embedding many documents."], ["E-commerce", "Checking stock across services."], ["Recruiting", "Enriching records."]],
  cards: [["How do you cap concurrency?", "A semaphore or client limits."], ["Which call raises on 4xx and 5xx?", "raise_for_status()."]],
  more: "HTTPX documentation: Async support.",
});
