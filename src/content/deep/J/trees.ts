import { d, r } from '../../schema';
export default d({
  teach: "A tree has one root, each node has children, and there are no cycles. Most tree answers are a few lines once you pick the traversal.\n\n### Depth-first\nGo down before across, usually by recursion. The order in which you handle the node gives its name.\n- **Preorder**: node, then children. Copying or printing a structure.\n- **Inorder**: left, node, right. In a binary search tree this gives sorted values.\n- **Postorder**: children first. Sizes, heights, deleting.\n\n### Breadth-first\nLevel by level with a queue. Use it for level questions and the nearest match to the root.\n\n### How to think recursively\nSay what the function returns for one node, assume it works for the children, and combine. Handle the empty tree first. Some problems need two facts from each child, such as height **and** whether it is balanced: return both.\n\n### Binary search tree\nEverything left is smaller and everything right larger, for the **whole** subtree, not only the direct child. Checking validity means carrying a low and high bound down.\n\n### Cost\nVisiting every node is linear. Depth-first uses memory proportional to the height, breadth-first to the width. A balanced tree has height about log n; a chain has height n, which can exceed Python's recursion limit, so use an explicit stack there.\n\n### Clarify\nAsk whether it is binary, whether it is a search tree and whether values repeat.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`tree = (8, (3, (1, None, None), (6, None, None)), (10, None, (14, None, None)))
def walk(t, order):
    if t is None:
        return []
    v, l, r = t
    left, right = walk(l, order), walk(r, order)
    return {'pre': [v] + left + right, 'in': left + [v] + right, 'post': left + right + [v]}[order]
for order in ('pre', 'in', 'post'):
    print(order, walk(tree, order))
level, nodes = [], [tree]
while nodes:
    level.append([n[0] for n in nodes])
    nodes = [c for n in nodes for c in n[1:] if c]
print(level)`,
      output: "pre [8, 3, 1, 6, 10, 14]\nin [1, 3, 6, 8, 10, 14]\npost [1, 6, 3, 14, 10, 8]\n[[8], [3, 10], [1, 6, 14]]",
      steps: ["Each node is a tuple of value, left and right.", "Inorder of a search tree comes out sorted.", "Postorder puts the root last, after both sides are known.", "The level loop collects one depth at a time."] },
  practice: [
    { kind: "python", prompt: "A binary tree is `(value, left, right)` or `None`. Write `height(t)` (empty is 0) and use it in `is_balanced(t)`.",
      starter: r`def height(t):
    return 0
def is_balanced(t):
    return True`,
      solution: r`def height(t):
    return 0 if t is None else 1 + max(height(t[1]), height(t[2]))
def is_balanced(t):
    if t is None:
        return True
    return abs(height(t[1]) - height(t[2])) <= 1 and is_balanced(t[1]) and is_balanced(t[2])`,
      tests: r`leaf = lambda v: (v, None, None)
assert height(None) == 0 and height((1, leaf(2), None)) == 2
assert is_balanced((1, leaf(2), leaf(3)))
assert not is_balanced((1, (2, (3, None, None), None), None))` },
    { kind: "python", prompt: "Write `path_sum(t, target)`: True if some root-to-**leaf** path adds to `target`.",
      starter: r`def path_sum(t, target):
    return False`,
      solution: r`def path_sum(t, target):
    if t is None:
        return False
    v, l, r = t
    if l is None and r is None:
        return v == target
    return path_sum(l, target - v) or path_sum(r, target - v)`,
      tests: r`leaf = lambda v: (v, None, None)
t = (5, (4, leaf(11), None), leaf(8))
assert path_sum(t, 20) and path_sum(t, 13)
assert not path_sum(t, 9) and not path_sum(t, 5) and not path_sum(None, 0)` },
    { kind: "python", prompt: "`is_bst(t)` checks only direct children, so a wrong value deeper down passes. Fix it.", bug: true,
      starter: r`def is_bst(t):
    if t is None:
        return True
    v, l, r = t
    if l and l[0] >= v:
        return False
    if r and r[0] <= v:
        return False
    return is_bst(l) and is_bst(r)`,
      solution: r`def is_bst(t, low=float('-inf'), high=float('inf')):
    if t is None:
        return True
    v, l, r = t
    return low < v < high and is_bst(l, low, v) and is_bst(r, v, high)`,
      tests: r`leaf = lambda v: (v, None, None)
assert is_bst((5, leaf(3), leaf(7)))
assert not is_bst((5, (3, None, leaf(9)), leaf(7)))
assert not is_bst((5, leaf(5), None))` },
  ],
  held: { kind: "python", prompt: "Write `lowest_common(t, a, b)` for a search tree containing both values: return the value of their lowest common ancestor.",
      starter: r`def lowest_common(t, a, b):
    return t[0]`,
      solution: r`def lowest_common(t, a, b):
    while True:
        v = t[0]
        if a < v and b < v:
            t = t[1]
        elif a > v and b > v:
            t = t[2]
        else:
            return v`,
      tests: r`leaf = lambda v: (v, None, None)
t = (6, (2, leaf(0), (4, leaf(3), leaf(5))), (8, leaf(7), leaf(9)))
assert lowest_common(t, 2, 8) == 6 and lowest_common(t, 3, 5) == 4 and lowest_common(t, 2, 4) == 2` },
  interview: [
    { q: "DFS against BFS on a tree?",
      weak: "DFS is always better.",
      strong: "DFS goes down a branch first and uses memory with the height; good for heights, paths and subtree answers. BFS goes level by level with memory up to the width; good for level questions and the closest node to the root.",
      points: ["order", "memory", "when each fits"],
      followups: [["What does inorder give on a search tree?", "The values in sorted order."], ["A very deep tree crashes recursion.", "Use an explicit stack."], ["How do you serialise a tree?", "Preorder with markers for empty children, so that it can be rebuilt."]] },
    { q: "What is the cost of searching a binary search tree?",
      weak: "Always logarithmic.",
      strong: "Proportional to its height: logarithmic if balanced, linear if it has become a chain.",
      points: ["height", "balance matters"] },
  ],
  checked: {"source": "Python behaviour checked by the tests; standard tree traversal definitions", "date": "24 December 2026"},
});
