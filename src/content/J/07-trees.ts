import { c, r } from '../schema';
export default c({
  title: "Trees",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Nodes with children and no cycles; visited depth-first or level by level.", why: "Menus, file systems, decision trees and indexes are trees.", how: "Write the answer for a node from the answers for its children.", when: "Hierarchical data.", misleads: "Deep recursion can exceed Python's limit; use an explicit stack." },
  practice: [{ kind: "python", prompt: "A tree is `(value, [children])`. Write `depth(t)` and `level_order(t)` (values level by level).", 
    starter: r`def depth(t):
    return 1
def level_order(t):
    return [t[0]]`,
    solution: r`from collections import deque
def depth(t):
    return 1 + max((depth(c) for c in t[1]), default=0)
def level_order(t):
    out, q = [], deque([t])
    while q:
        v, kids = q.popleft()
        out.append(v)
        q.extend(kids)
    return out`,
    tests: r`t = (1, [(2, [(4, [])]), (3, [])])
assert depth(t) == 3
assert level_order(t) == [1, 2, 3, 4]` }],
  interview: [{ q: "DFS against BFS on a tree?", weak: "They are the same.", strong: "DFS goes deep with a stack or recursion and suits whole-subtree results; BFS uses a queue, visits by level and finds the shallowest match.", points: ["stack against queue", "use cases"] }],
  apply: [["HR", "Org chart levels."], ["E-commerce", "Category trees."], ["Healthcare", "Decision protocols."]],
  cards: [["Structure for BFS?", "A queue."], ["Depth of a leaf-only tree?", "1."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
