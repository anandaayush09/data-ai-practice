import { d, r } from '../../schema';
export default d({
  teach: "A graph is nodes joined by edges: roads, dependencies, friendships, pages. First decide whether edges are directed and weighted.\n\n### Representation\nAn adjacency list, a dict from node to neighbours, is usual. For an edge list, build it first. A grid is a graph too: each cell joins its four neighbours.\n\n### Visiting\nAlways keep a **visited** set, or cycles trap you. Mark a node when you add it to the queue, not when you remove it, or it can be added many times.\n\n- **Breadth-first** with a queue explores in order of distance, so it finds the fewest edges.\n- **Depth-first** with a stack or recursion suits reachability, components and cycle detection.\nBoth are linear in nodes plus edges.\n\n### Connected components\nStart a search from every unvisited node and count the starts.\n\n### Ordering dependencies\nA **topological sort** lists a directed acyclic graph so that every edge points forward. Repeatedly take a node with no remaining incoming edges. If some nodes are never taken, there is a cycle.\n\n### Weighted shortest paths\nWith non-negative weights use **Dijkstra**: a heap of tentative distances, expanding the closest first. Negative weights need another method, such as Bellman-Ford.\n\n### Grouping\n**Union-find** merges sets and answers \"same group?\" quickly, useful when edges arrive one at a time.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`from collections import deque
deps = {'load': [], 'clean': ['load'], 'train': ['clean'], 'report': ['train', 'clean']}
indegree = {t: len(d) for t, d in deps.items()}
users = {}
for t, d in deps.items():
    for p in d:
        users.setdefault(p, []).append(t)
ready = deque(t for t, n in indegree.items() if n == 0)
order = []
while ready:
    t = ready.popleft()
    order.append(t)
    for u in users.get(t, []):
        indegree[u] -= 1
        if indegree[u] == 0:
            ready.append(u)
    print('ran', t, 'waiting', {k: v for k, v in indegree.items() if v})
print(order)`,
      output: "ran load waiting {'train': 1, 'report': 2}\nran clean waiting {'report': 1}\nran train waiting {}\nran report waiting {}\n['load', 'clean', 'train', 'report']",
      steps: ["Each task lists what it depends on.", "A task becomes ready when its count of unfinished dependencies is zero.", "Running a task lowers the counts of those that use it.", "This is how a pipeline tool decides the order of its steps."] },
  practice: [
    { kind: "python", prompt: "Write `islands(grid)`: count groups of \"1\" cells joined up, down, left or right. `grid` is a list of strings.",
      starter: r`def islands(grid):
    return 0`,
      solution: r`def islands(grid):
    seen, count = set(), 0
    for r, row in enumerate(grid):
        for c, v in enumerate(row):
            if v == '1' and (r, c) not in seen:
                count += 1
                stack = [(r, c)]
                seen.add((r, c))
                while stack:
                    y, x = stack.pop()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < len(grid) and 0 <= nx < len(row) and grid[ny][nx] == '1' and (ny, nx) not in seen:
                            seen.add((ny, nx))
                            stack.append((ny, nx))
    return count`,
      tests: r`assert islands(['11000', '11000', '00100', '00011']) == 3
assert islands(['0']) == 0
assert islands(['111', '010', '111']) == 1` },
    { kind: "python", prompt: "Write `cheapest(graph, a, b)` with Dijkstra: `graph[u]` is a list of `(v, weight)`; return the lowest total or -1.",
      starter: r`def cheapest(graph, a, b):
    return -1`,
      solution: r`import heapq
def cheapest(graph, a, b):
    best = {a: 0}
    heap = [(0, a)]
    while heap:
        d, u = heapq.heappop(heap)
        if u == b:
            return d
        if d > best[u]:
            continue
        for v, w in graph.get(u, []):
            if d + w < best.get(v, float('inf')):
                best[v] = d + w
                heapq.heappush(heap, (d + w, v))
    return -1`,
      tests: r`g = {'a': [('b', 4), ('c', 1)], 'c': [('b', 1)], 'b': [('d', 5)]}
assert cheapest(g, 'a', 'b') == 2 and cheapest(g, 'a', 'd') == 7
assert cheapest(g, 'd', 'a') == -1 and cheapest(g, 'a', 'a') == 0` },
    { kind: "python", prompt: "`has_cycle(graph)` for a directed graph reports a cycle whenever it meets a visited node, even on a diamond with no cycle. Fix it.", bug: true,
      starter: r`def has_cycle(graph):
    seen = set()
    def visit(n):
        if n in seen:
            return True
        seen.add(n)
        return any(visit(m) for m in graph.get(n, []))
    return any(visit(n) for n in graph if n not in seen)`,
      solution: r`def has_cycle(graph):
    state = {}
    def visit(n):
        if state.get(n) == 1:
            return True
        if state.get(n) == 2:
            return False
        state[n] = 1
        if any(visit(m) for m in graph.get(n, [])):
            return True
        state[n] = 2
        return False
    return any(visit(n) for n in graph)`,
      tests: r`assert has_cycle({'a': ['b', 'c'], 'b': ['d'], 'c': ['d'], 'd': []}) is False
assert has_cycle({'a': ['b'], 'b': ['c'], 'c': ['a']}) is True
assert has_cycle({'a': ['a']}) is True
assert has_cycle({}) is False` },
  ],
  held: { kind: "python", prompt: "Write `components(n, edges)`: the number of connected groups among nodes `0..n-1` with undirected edges, using union-find.",
      starter: r`def components(n, edges):
    return n`,
      solution: r`def components(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    count = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            count -= 1
    return count`,
      tests: r`assert components(5, [(0, 1), (1, 2), (3, 4)]) == 2
assert components(3, []) == 3
assert components(3, [(0, 1), (1, 0), (0, 2), (2, 1)]) == 1` },
  interview: [
    { q: "Why does BFS give the shortest path in an unweighted graph?",
      weak: "Because it visits every node.",
      strong: "It visits all nodes at distance 1, then 2, and so on, so the first time it reaches a node is by a route with the fewest edges.",
      points: ["level order", "first visit is shortest"],
      followups: [["And with weights?", "Dijkstra with a heap for non-negative weights; Bellman-Ford if some are negative."], ["How do you return the path itself?", "Store each node parent when first reached and walk back."], ["The graph is too large for memory.", "Partition it, search from both ends, or use a graph database or precomputed structure."]] },
    { q: "How do you order tasks with dependencies?",
      weak: "Run them as listed.",
      strong: "A topological sort: repeatedly run tasks with no unmet dependencies; if some never become ready there is a cycle.",
      points: ["topological order", "detect cycle"] },
  ],
  checked: {"source": "Python documentation: heapq and collections.deque", "url": "https://docs.python.org/3/library/heapq.html", "date": "24 December 2026"},
});
