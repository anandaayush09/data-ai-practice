import { d, r } from '../../schema';
export default d({
  teach: "A heap keeps the smallest item ready at all times without keeping everything sorted.\n\n### Operations\n`heapq` works on a plain list. `heappush` and `heappop` cost log n, `heap[0]` reads the smallest, and `heapify` turns a list into a heap in linear time. Python's heap is a **min-heap**; for largest-first, push negated values.\n\nItems can be tuples, compared by their first element, so `(priority, order, item)` is the usual form. The counter in the middle keeps equal priorities in arrival order and avoids comparing the items.\n\n### Top k\nKeep a min-heap of size k. Each new value that beats the smallest replaces it. Time is n log k and memory k, so it works on a stream that never ends. Note the inversion: the **smallest** of the kept values sits on top, ready to be dropped.\n\n### Other uses\n- **Merging** k sorted lists: put the head of each in a heap.\n- **Running median**: a max-heap for the lower half and a min-heap for the upper, kept level in size.\n- **Scheduling** and Dijkstra: always take the most urgent next.\n\n### When not to\nIf you need the whole order, sort. If you need one maximum once, use `max`. A heap does not support fast search or removal of an arbitrary item; the usual workaround is to mark entries as stale and skip them when popped.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`import heapq
heap = []
for n in [5, 1, 9, 3, 7, 8]:
    heapq.heappush(heap, n)
    if len(heap) > 3:
        dropped = heapq.heappop(heap)
        print(f'add {n}, drop {dropped}, keep {sorted(heap)}')
    else:
        print(f'add {n}, keep {sorted(heap)}')
print('third largest', heap[0])`,
      output: "add 5, keep [5]\nadd 1, keep [1, 5]\nadd 9, keep [1, 5, 9]\nadd 3, drop 1, keep [3, 5, 9]\nadd 7, drop 3, keep [5, 7, 9]\nadd 8, drop 5, keep [7, 8, 9]\nthird largest 7",
      steps: ["The heap holds at most three values.", "When a fourth arrives, the smallest is removed.", "What remains is always the three largest seen.", "The top of the heap is the smallest of them: the third largest."] },
  practice: [
    { kind: "python", prompt: "Write `merge_sorted(lists)` merging any number of sorted lists with a heap, without sorting everything.",
      starter: r`def merge_sorted(lists):
    return lists[0] if lists else []`,
      solution: r`import heapq
def merge_sorted(lists):
    heap = [(l[0], i, 0) for i, l in enumerate(lists) if l]
    heapq.heapify(heap)
    out = []
    while heap:
        v, i, j = heapq.heappop(heap)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out`,
      tests: r`assert merge_sorted([[1, 4, 5], [1, 3, 4], [2, 6]]) == [1, 1, 2, 3, 4, 4, 5, 6]
assert merge_sorted([[], []]) == []
assert merge_sorted([]) == []` },
    { kind: "python", prompt: "Write a class `Median` with `add(x)` and `median()` using two heaps.",
      starter: r`class Median:
    def __init__(self):
        self.items = []
    def add(self, x):
        self.items.append(x)
    def median(self):
        return self.items[len(self.items) // 2]`,
      solution: r`import heapq
class Median:
    def __init__(self):
        self.low, self.high = [], []
    def add(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))
    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2`,
      tests: r`m = Median()
seen = []
for x in [5, 15, 1, 3, 8, 2]:
    m.add(x); seen.append(x)
    s = sorted(seen)
    n = len(s)
    assert m.median() == (s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2)` },
    { kind: "python", prompt: "`run_jobs(jobs)` should return names by priority (lower first), keeping arrival order for equal priorities. Each job is `(priority, payload)` and payloads are dicts, so equal priorities crash. Fix it.", bug: true,
      starter: r`import heapq
def run_jobs(jobs):
    heap = []
    for priority, payload in jobs:
        heapq.heappush(heap, (priority, payload))
    return [heapq.heappop(heap)[1]['name'] for _ in jobs]`,
      solution: r`import heapq
def run_jobs(jobs):
    heap = []
    for i, (priority, payload) in enumerate(jobs):
        heapq.heappush(heap, (priority, i, payload))
    return [heapq.heappop(heap)[2]['name'] for _ in jobs]`,
      tests: r`jobs = [(2, {'name': 'c'}), (1, {'name': 'a'}), (2, {'name': 'd'}), (1, {'name': 'b'})]
assert run_jobs(jobs) == ['a', 'b', 'c', 'd']
assert run_jobs([]) == []` },
  ],
  held: { kind: "python", prompt: "Write `k_closest(points, k)`: the k points nearest the origin, nearest first, keeping only k in the heap.",
      starter: r`def k_closest(points, k):
    return points[:k]`,
      solution: r`import heapq
def k_closest(points, k):
    heap = []
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [(x, y) for _, x, y in sorted(heap, reverse=True)]`,
      tests: r`assert k_closest([(3, 3), (5, -1), (-2, 4), (0, 1)], 2) == [(0, 1), (3, 3)]
assert k_closest([(1, 1)], 3) == [(1, 1)]` },
  interview: [
    { q: "Top 10 of a billion numbers?",
      weak: "Sort them all and take ten.",
      strong: "Keep a min-heap of ten while streaming: compare each with the smallest and replace if larger. About n log 10 time and memory for ten values. Across machines, find the top ten on each and merge.",
      points: ["min-heap of size k", "streaming", "distributed merge"],
      followups: [["Why a min-heap for the largest?", "The smallest kept value is the one to evict, so it should be on top."], ["Could quickselect work?", "Yes, linear on average, but it needs the data in memory and reorders it."], ["Top ten most frequent words?", "Count with a map, then keep a heap of ten over the counts; for huge vocabularies use approximate counting."]] },
    { q: "What is the cost of heapify against repeated push?",
      weak: "The same.",
      strong: "heapify is linear; pushing n items one by one costs n log n.",
      points: ["linear heapify", "n log n for pushes"] },
  ],
  checked: {"source": "Python documentation: heapq, heap queue algorithm", "url": "https://docs.python.org/3/library/heapq.html", "date": "24 December 2026"},
});
