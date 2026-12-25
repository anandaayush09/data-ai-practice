import { d, r } from '../../schema';
export default d({
  teach: "**Redis** keeps data in memory, so reads take well under the time of a database query. The common use is a **cache** in front of slower work.\n\n### Cache-aside\n1. Look up the key.\n2. On a hit, return it.\n3. On a miss, compute or query, store it with an expiry, return it.\n\n### Keys\nThe key must contain **everything that changes the answer**: user or tenant, language, filters, and a version of the prompt or model. A missing part serves one person's result to another.\n\n### Freshness\nA **TTL** bounds how old data can be. On a write, update the database first, then **delete** the key, so the next read refills it. Decide how stale is acceptable; that is a product question.\n\n### Trouble\n- **Stampede:** a popular key expires and hundreds of requests recompute it. Add random spread to TTLs, or let one request refresh while others wait.\n- **Memory full:** set a limit and an eviction policy such as least recently used.\n- **Redis down:** fall back to the source, with limits so it is not flattened.\n\n### Also used for\nCounters and rate limits with `INCR` and `EXPIRE`, sessions, locks and queues.\n\n### Should you cache at all?\nFirst measure. If a query is slow because an index is missing, fix that; a cache hides the problem and adds a second place where data can be wrong. Cache when the same result is read far more often than it changes, is costly to produce and may be slightly old. State all three before proposing one.\n\n### Common mistakes\n- Caching without an expiry.\n- Keys that ignore the user.\n- Treating the cache as the only copy.\n- Caching errors for as long as successes.",
  example: { kind: "python", packages: ["fakeredis"],
      code: r`import fakeredis
r = fakeredis.FakeRedis()
slow_calls = []
def price(item):
    key = f'price:{item}'
    hit = r.get(key)
    if hit:
        return f'{hit.decode()} (cache)'
    slow_calls.append(item)
    r.set(key, 20, ex=60)
    return '20 (database)'
print(price('pen'))
print(price('pen'))
r.delete('price:pen')
print(price('pen'))
print('database calls:', len(slow_calls))`,
      output: "20 (database)\n20 (cache)\n20 (database)\ndatabase calls: 2",
      steps: ["An in-memory fake stands in for Redis.", "The first read misses and fills the cache.", "The second is served from the cache.", "After the key is deleted the database is read again."] },
  practice: [
    { kind: "choice", prompt: "Which key is right for a search result that depends on the user and the language?",
      options: ["search:user 42:hi:shoes, so that every part that matters is included", "search:shoes, so that everyone who types the same words shares it", "search:user 42, so that each person has just one stored result", "search:latest, so that the newest result replaces all of the older"],
      answer: [0], why: "Everything that changes the answer belongs in the key." },
    { kind: "python", prompt: "Write `update(r, db, item, price)`: save to `db`, then remove the cached key `price:<item>`.", packages: ["fakeredis"],
      starter: r`import fakeredis
def update(r, db, item, price):
    db[item] = price`,
      solution: r`import fakeredis
def update(r, db, item, price):
    db[item] = price
    r.delete(f'price:{item}')`,
      tests: r`r = fakeredis.FakeRedis()
r.set('price:pen', 20)
r.set('price:ink', 50)
db = {}
update(r, db, 'pen', 25)
assert db == {'pen': 25}
assert r.get('price:pen') is None
assert r.get('price:ink') == b'50'` },
    { kind: "python", prompt: "Users of one company see another company's answers. Fix `cache_key`.", bug: true,
      starter: r`def cache_key(tenant, question, lang):
    return 'ans:' + question.lower().strip()`,
      solution: r`def cache_key(tenant, question, lang):
    return f'ans:{tenant}:{lang}:{question.lower().strip()}'`,
      tests: r`a = cache_key('acme', 'Leave policy?', 'en')
assert a == cache_key('acme', ' leave policy? ', 'en')
assert a != cache_key('globex', 'Leave policy?', 'en')
assert a != cache_key('acme', 'Leave policy?', 'hi')` },
  ],
  held: { kind: "python", prompt: "Write `allow(r, user, limit, window)` using `INCR`; set the expiry on the first request of a window. Return True while the count is within `limit`.", packages: ["fakeredis"],
      starter: r`import fakeredis
def allow(r, user, limit, window):
    return True`,
      solution: r`import fakeredis
def allow(r, user, limit, window):
    key = f'rate:{user}'
    n = r.incr(key)
    if n == 1:
        r.expire(key, window)
    return n <= limit`,
      tests: r`r = fakeredis.FakeRedis()
assert [allow(r, 'a', 2, 60) for _ in range(3)] == [True, True, False]
assert allow(r, 'b', 2, 60)
assert 0 < r.ttl('rate:a') <= 60` },
  interview: [
    { q: "A popular cache key expires and the database falls over. What happened and how do you fix it?",
      weak: "Increase the TTL.",
      strong: "A stampede: many requests missed at once and all recomputed. I let one refresh under a lock while others serve the old value or wait, spread expiry times and refresh hot keys early.",
      points: ["stampede", "single refresher or lock", "spread expiry"],
      followups: [["The lock holder crashes.", "Give the lock its own short expiry so it is released."], ["Can you serve stale data?", "Often yes for a short time, which keeps the site up while one request refreshes; the product decides how stale."], ["How do you know caching helps?", "Track hit rate, latency with and without and the load on the source."]] },
    { q: "How do you keep a cache consistent with the database?",
      weak: "Update both at the same time.",
      strong: "Write the database, then delete the key, with a TTL as a safety net. Exact consistency needs more work, so I state the staleness we accept.",
      points: ["delete on write", "TTL safety net", "accepted staleness"] },
  ],
  checked: {"source": "Redis documentation: Key eviction", "url": "https://redis.io/docs/latest/develop/reference/eviction/", "date": "24 December 2026"},
});
