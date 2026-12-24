import { d, r } from '../../schema';
export default d({
  teach: "Backtracking tries choices one at a time, goes deeper, and undoes the choice before trying the next. It explores a tree of partial answers.\n\n### The template\nIf the partial answer is complete, record a **copy**. Otherwise, for each allowed choice: add it, recurse, remove it.\n\nRecording the list itself instead of a copy is the classic bug: every result ends up being the same, empty list.\n\n### Which choices are allowed\n- **Subsets**: from a start index onward, so each set appears once.\n- **Permutations**: any item not already used.\n- **Combinations with reuse**: from the current index, not the next.\n- **Constraint puzzles** such as N-queens: only placements that do not conflict.\n\n### Duplicates in the input\nSort, then skip a choice equal to the one just tried at the same depth.\n\n### Pruning\nStop a branch as soon as it cannot succeed, such as a sum already over the target with positive numbers. It does not change the worst case but often changes the running time enormously.\n\n### Cost\nIt is exponential: 2 to the power n subsets, n factorial permutations. Say this, and say what input size is realistic.\n\n### When not to\nIf you only need a count or a best value and the same subproblems repeat, **dynamic programming** is far faster. `itertools` covers plain permutations and combinations.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def permutations(items):
    out, chosen, used = [], [], set()
    def go(depth):
        if len(chosen) == len(items):
            out.append(chosen[:])
            return
        for i, x in enumerate(items):
            if i in used:
                continue
            chosen.append(x); used.add(i)
            if depth == 0:
                print('starting with', x)
            go(depth + 1)
            chosen.pop(); used.remove(i)
    go(0)
    return out
print(permutations(['a', 'b', 'c']))`,
      output: "starting with a\nstarting with b\nstarting with c\n[['a', 'b', 'c'], ['a', 'c', 'b'], ['b', 'a', 'c'], ['b', 'c', 'a'], ['c', 'a', 'b'], ['c', 'b', 'a']]",
      steps: ["Each level of recursion fills one position.", "`used` stops an item appearing twice in one answer.", "After returning, the choice is undone before the next is tried.", "A copy of `chosen` is stored, giving six orderings."] },
  practice: [
    { kind: "python", prompt: "Write `brackets(n)`: all valid strings of `n` pairs of parentheses, in sorted order.",
      starter: r`def brackets(n):
    return ['()' * n]`,
      solution: r`def brackets(n):
    out = []
    def go(s, opened, closed):
        if len(s) == 2 * n:
            out.append(s)
            return
        if opened < n:
            go(s + '(', opened + 1, closed)
        if closed < opened:
            go(s + ')', opened, closed + 1)
    go('', 0, 0)
    return out`,
      tests: r`assert brackets(3) == ['((()))', '(()())', '(())()', '()(())', '()()()']
assert brackets(1) == ['()']` },
    { kind: "python", prompt: "Write `queens(n)`: the number of ways to place n queens so none attack each other.",
      starter: r`def queens(n):
    return 0`,
      solution: r`def queens(n):
    cols, down, up = set(), set(), set()
    def place(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c not in cols and r - c not in down and r + c not in up:
                cols.add(c); down.add(r - c); up.add(r + c)
                total += place(r + 1)
                cols.remove(c); down.remove(r - c); up.remove(r + c)
        return total
    return place(0)`,
      tests: r`assert [queens(n) for n in (1, 2, 3, 4, 5, 6)] == [1, 0, 0, 2, 10, 4]` },
    { kind: "python", prompt: "`subsets(nums)` returns the right number of lists but every one is empty. Fix it.", bug: true,
      starter: r`def subsets(nums):
    out, cur = [], []
    def go(start):
        out.append(cur)
        for i in range(start, len(nums)):
            cur.append(nums[i])
            go(i + 1)
            cur.pop()
    go(0)
    return out`,
      solution: r`def subsets(nums):
    out, cur = [], []
    def go(start):
        out.append(cur[:])
        for i in range(start, len(nums)):
            cur.append(nums[i])
            go(i + 1)
            cur.pop()
    go(0)
    return out`,
      tests: r`assert sorted(subsets([1, 2, 3])) == [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
assert subsets([]) == [[]]` },
  ],
  held: { kind: "python", prompt: "Write `unique_permutations(nums)`: each distinct ordering once, in sorted order, without generating duplicates and removing them.",
      starter: r`def unique_permutations(nums):
    return [nums]`,
      solution: r`def unique_permutations(nums):
    count = {}
    for n in sorted(nums):
        count[n] = count.get(n, 0) + 1
    out, cur = [], []
    def go():
        if len(cur) == len(nums):
            out.append(cur[:])
            return
        for n in count:
            if count[n]:
                count[n] -= 1
                cur.append(n)
                go()
                cur.pop()
                count[n] += 1
    go()
    return out`,
      tests: r`assert unique_permutations([1, 1, 2]) == [[1, 1, 2], [1, 2, 1], [2, 1, 1]]
assert unique_permutations([3]) == [[3]]` },
  interview: [
    { q: "What is backtracking?",
      weak: "Recursion that goes back.",
      strong: "A depth-first search over partial solutions: choose, recurse, undo, and prune branches that cannot lead to a solution. It is used to enumerate subsets, permutations and constraint puzzles.",
      points: ["choose explore undo", "pruning", "exponential"],
      followups: [["How do you avoid duplicate answers?", "Sort and skip equal choices at the same depth, or count values."], ["When is dynamic programming better?", "When subproblems repeat and only a count or optimum is needed."], ["What limits the input size?", "Exponential growth: subsets of 20 are about a million, permutations of 10 about 3.6 million."]] },
    { q: "Why copy the list when recording a result?",
      weak: "For speed.",
      strong: "The same list is changed afterwards, so without a copy every stored result refers to it and ends up identical.",
      points: ["shared reference", "copy"] },
  ],
  checked: {"source": "Python documentation: itertools", "url": "https://docs.python.org/3/library/itertools.html", "date": "24 December 2026"},
});
