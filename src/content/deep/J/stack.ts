import { d, r } from '../../schema';
export default d({
  teach: "A stack is last in, first out. Use it when the most recent unfinished thing must be dealt with first.\n\n### Signals\nMatching pairs, undo, nesting, evaluating expressions, and \"the next greater element\".\n\n### In Python\nA list: `append` pushes, `pop` removes the top, `stack[-1]` peeks. Check that it is not empty before popping.\n\n### Matching\nPush each opener. On a closer, the top must be its partner. At the end the stack must be empty, which catches unclosed openers.\n\n### Monotonic stack\nTo find, for each item, the next larger one to its right, keep indices whose answer is still unknown. Their values decrease from bottom to top. When a larger value arrives, pop every smaller one and record the answer. Each index is pushed and popped at most once, so it is linear although there is a loop inside.\n\nThe same idea solves daily temperatures, stock spans and the largest rectangle in a histogram.\n\n### Recursion\nEvery recursive method can be written with your own stack. That avoids Python's recursion limit on deep inputs.\n\n### Extra state\nA stack that also reports its minimum keeps, beside each value, the minimum so far.\n\n### Care\nDecide what to store: values, indices, or pairs. Indices are usually better, since you can get the value and also measure distance.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def next_greater(nums):
    out = [None] * len(nums)
    waiting = []
    for i, n in enumerate(nums):
        while waiting and nums[waiting[-1]] < n:
            out[waiting.pop()] = n
        waiting.append(i)
        print(f'after {n}: waiting values {[nums[j] for j in waiting]}')
    return out
print(next_greater([4, 2, 5, 1, 3]))`,
      output: "after 4: waiting values [4]\nafter 2: waiting values [4, 2]\nafter 5: waiting values [5]\nafter 1: waiting values [5, 1]\nafter 3: waiting values [5, 3]\n[5, 5, None, 3, None]",
      steps: ["`waiting` holds positions whose next greater value is not yet known.", "When 5 arrives, it answers both 2 and 4.", "The waiting values always decrease from left to right.", "Items never answered stay None."] },
  practice: [
    { kind: "python", prompt: "Write `rpn(tokens)` to evaluate reverse Polish notation with `+ - * /`, where division truncates towards zero.",
      starter: r`def rpn(tokens):
    return 0`,
      solution: r`def rpn(tokens):
    st = []
    for t in tokens:
        if t in ('+', '-', '*', '/'):
            b, a = st.pop(), st.pop()
            st.append(a + b if t == '+' else a - b if t == '-' else a * b if t == '*' else int(a / b))
        else:
            st.append(int(t))
    return st[0]`,
      tests: r`assert rpn(['2', '1', '+', '3', '*']) == 9
assert rpn(['4', '13', '5', '/', '+']) == 6
assert rpn(['7', '-2', '/']) == -3` },
    { kind: "python", prompt: "Write `days_until_warmer(temps)`: for each day, how many days until a warmer one, or 0.",
      starter: r`def days_until_warmer(temps):
    return [0] * len(temps)`,
      solution: r`def days_until_warmer(temps):
    out, st = [0] * len(temps), []
    for i, t in enumerate(temps):
        while st and temps[st[-1]] < t:
            j = st.pop()
            out[j] = i - j
        st.append(i)
    return out`,
      tests: r`assert days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]
assert days_until_warmer([]) == []` },
    { kind: "python", prompt: "`MinStack.minimum()` is wrong after the smallest value is popped. Fix it with constant time per operation.", bug: true,
      starter: r`class MinStack:
    def __init__(self):
        self.items = []
        self.low = None
    def push(self, x):
        self.items.append(x)
        self.low = x if self.low is None else min(self.low, x)
    def pop(self):
        return self.items.pop()
    def minimum(self):
        return self.low`,
      solution: r`class MinStack:
    def __init__(self):
        self.items = []
    def push(self, x):
        low = x if not self.items else min(x, self.items[-1][1])
        self.items.append((x, low))
    def pop(self):
        return self.items.pop()[0]
    def minimum(self):
        return self.items[-1][1] if self.items else None`,
      tests: r`s = MinStack()
for x in (5, 3, 7, 2):
    s.push(x)
assert s.minimum() == 2 and s.pop() == 2 and s.minimum() == 3
s.pop(); s.pop()
assert s.minimum() == 5
s.pop()
assert s.minimum() is None` },
  ],
  held: { kind: "python", prompt: "Write `simplify(path)` for a Unix-style path: handle `.`, `..` and repeated slashes.",
      starter: r`def simplify(path):
    return path`,
      solution: r`def simplify(path):
    st = []
    for part in path.split('/'):
        if part == '..':
            if st:
                st.pop()
        elif part and part != '.':
            st.append(part)
    return '/' + '/'.join(st)`,
      tests: r`assert simplify('/a/./b/../../c/') == '/c'
assert simplify('/../') == '/'
assert simplify('//home//x') == '/home/x'` },
  interview: [
    { q: "Why a stack for bracket matching?",
      weak: "Because it is fast.",
      strong: "The last bracket opened must be the first closed, which is exactly last in, first out. I push openers, compare on closers, and require an empty stack at the end.",
      points: ["LIFO matches nesting", "empty at end"],
      followups: [["Could counters replace the stack?", "Only for a single bracket type; with several, order matters."], ["What is a monotonic stack?", "One kept in increasing or decreasing order to answer next greater or smaller questions in linear time."], ["Deep recursion fails in Python. What then?", "Use an explicit stack."]] },
    { q: "Stack or queue for depth-first search?",
      weak: "Queue.",
      strong: "A stack, or recursion. A queue gives breadth-first order.",
      points: ["stack depth", "queue breadth"] },
  ],
  checked: {"source": "Python documentation: Data Structures: using lists as stacks", "url": "https://docs.python.org/3/tutorial/datastructures.html", "date": "24 December 2026"},
});
