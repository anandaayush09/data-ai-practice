import { c, r } from '../schema';
export default c({
  title: "Caching strategies",
  depth: "conceptual",
  understand: {
    what: "Cache-aside, write-through and write-behind, with eviction policies such as least recently used.",
    why: "Caching is the usual first answer to read load.",
    how: "Decide what to cache, the key, expiry and how writes invalidate.",
    when: "Read-heavy paths.",
    misleads: "Stale data and stampedes appear when expiry and invalidation are not designed.",
  },
  practice: [
    { kind: "python", prompt: "Write an `LRU(size)` class with `get(key)` (None if absent) and `put(key, value)`.", 
      starter: r`class LRU:
    def __init__(self, size):
        self.data = {}
    def get(self, key):
        return self.data.get(key)
    def put(self, key, value):
        self.data[key] = value`,
      solution: r`class LRU:
    def __init__(self, size):
        self.size, self.data = size, {}
    def get(self, key):
        if key not in self.data:
            return None
        self.data[key] = self.data.pop(key)
        return self.data[key]
    def put(self, key, value):
        self.data.pop(key, None)
        self.data[key] = value
        if len(self.data) > self.size:
            del self.data[next(iter(self.data))]`,
      tests: r`c = LRU(2)
c.put("a", 1); c.put("b", 2); assert c.get("a") == 1
c.put("c", 3)
assert c.get("b") is None and c.get("a") == 1 and c.get("c") == 3` },
  ],
  interview: [{ q: "Cache-aside against write-through?", weak: "They are the same.",
    strong: "Cache-aside fills on a miss and risks staleness; write-through updates cache on every write, fresher but slower writes and caches unread data.",
    points: ["when each fills", "trade-off"] }],
  cards: [["What does LRU evict?", "The least recently used item."], ["Risk of write-behind?", "Losing writes if the cache fails."]],
  more: "Designing Data-Intensive Applications.",
});
