import { c, r } from '../schema';
export default c({
  title: "Graphs",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Nodes and edges; explored with BFS or DFS while remembering what was visited.", why: "Networks, dependencies and state machines are graphs.", how: "Adjacency lists plus a visited set.", when: "Reachability, shortest unweighted path, ordering.", misleads: "Without a visited set, cycles loop forever." },
  practice: [{ kind: "python", prompt: "Write `shortest(graph, a, b)`: fewest edges from a to b, or -1.", 
    starter: r`def shortest(graph, a, b):
    return -1`,
    solution: r`from collections import deque
def shortest(graph, a, b):
    q, seen = deque([(a, 0)]), {a}
    while q:
        node, d = q.popleft()
        if node == b:
            return d
        for n in graph.get(node, []):
            if n not in seen:
                seen.add(n)
                q.append((n, d + 1))
    return -1`,
    tests: r`g = {1: [2, 3], 2: [4], 3: [4], 4: [1]}
assert shortest(g, 1, 4) == 2
assert shortest(g, 1, 1) == 0
assert shortest(g, 4, 9) == -1` }],
  interview: [{ q: "Why does BFS give the shortest path in an unweighted graph?", weak: "It visits everything.", strong: "It explores in order of distance from the start, so the first time it reaches a node is by a path with the fewest edges. With weights use Dijkstra.", points: ["level order", "visited set", "weights need Dijkstra"] }],
  apply: [["Logistics", "Fewest hops between hubs."], ["Cybersecurity", "What an account can reach."], ["Recruiting", "Referral connections."]],
  cards: [["BFS uses?", "A queue."], ["Purpose of visited?", "Avoid repeats and loops."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
