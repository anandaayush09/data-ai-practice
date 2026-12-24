import { c, r } from '../schema';
export default c({
  title: "Redis caching",
  depth: "working",
  understand: {
    what: "Keeping computed results in memory with an expiry: read the cache, else compute and store.",
    why: "It cuts latency and load on slow services.",
    how: "Cache-aside with a key that includes everything affecting the result, a TTL, and deletion on writes.",
    when: "Repeated reads of data that may be slightly old.",
    alternatives: "In-process cache for one server; database indexes first.",
    misleads: "A key missing the user id serves one person's data to another. Many keys expiring together stampede the database.",
    code: r`value = r.get(key)
if value is None:
    value = compute(); r.set(key, value, ex=300)`,
  },
  practice: [
    { kind: "python", packages: ["fakeredis"], prompt: "Write `cached(r, key, ttl, compute)` using cache-aside with JSON values.",
      starter: r`import json, fakeredis
def cached(r, key, ttl, compute):
    return compute()`,
      solution: r`import json, fakeredis
def cached(r, key, ttl, compute):
    hit = r.get(key)
    if hit is not None:
        return json.loads(hit)
    value = compute()
    r.set(key, json.dumps(value), ex=ttl)
    return value`,
      tests: r`r_ = fakeredis.FakeRedis()
calls = []
def f():
    calls.append(1); return {"n": 1}
assert cached(r_, "k", 60, f) == {"n": 1} and cached(r_, "k", 60, f) == {"n": 1}
assert len(calls) == 1 and 0 < r_.ttl("k") <= 60` },
  ],
  interview: [{ q: "What are the hard parts of caching?", weak: "Installing Redis.",
    strong: "Invalidation and keys: knowing when data is stale, including every input in the key, avoiding stampedes, and deciding what happens when the cache is down.",
    points: ["invalidation", "key design", "stampede and failure"] }],
  apply: [["E-commerce", "Product pages."], ["Travel", "Fare lookups for a short time."], ["Company knowledge search", "Repeated queries."]],
  cards: [["What is cache-aside?", "Read cache, on miss compute and store."], ["Why set a TTL?", "To bound staleness and memory."]],
  more: "Redis documentation: caching patterns.",
});
