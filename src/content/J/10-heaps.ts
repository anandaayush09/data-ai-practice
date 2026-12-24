import { c, r } from '../schema';
export default c({
  title: "Heaps",
  depth: "working",
  level: { da: 0 },
  understand: { what: "A structure that always gives the smallest item quickly.", why: "Top-k and scheduling without sorting everything.", how: "heapq with a heap of size k for the largest k.", when: "Streams, priority queues, merging.", misleads: "heapq is a min-heap; negate values for a max-heap." },
  practice: [{ kind: "python", prompt: "Write `top_k(stream, k)`: the k largest values, largest first, holding only k at a time.", 
    starter: r`def top_k(stream, k):
    return []`,
    solution: r`import heapq
def top_k(stream, k):
    heap = []
    for x in stream:
        if len(heap) < k:
            heapq.heappush(heap, x)
        else:
            heapq.heappushpop(heap, x)
    return sorted(heap, reverse=True)`,
    tests: r`assert top_k(iter([5, 1, 9, 3, 7]), 3) == [9, 7, 5]
assert top_k([1], 3) == [1]` }],
  interview: [{ q: "Top 10 of a billion numbers?", weak: "Sort them and take ten.", strong: "Keep a min-heap of size 10: replace the smallest when a bigger one arrives. O(n log k) time and O(k) memory, streaming.", points: ["size-k min-heap", "n log k"] }],
  apply: [["E-commerce", "Best sellers from a stream."], ["Developer tools", "Slowest requests."], ["Customer support", "Most urgent tickets first."]],
  cards: [["heapq is which kind?", "Min-heap."], ["Push cost?", "O(log n)."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
