import { c, r } from '../schema';
export default c({
  title: "Stack",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Last in, first out: push and pop at one end.", why: "Fits matching, undo and next-greater problems.", how: "Push what is waiting for a partner; pop when it arrives.", when: "Brackets, expression parsing, monotonic stacks.", misleads: "Popping an empty stack is the usual bug." },
  practice: [{ kind: "python", prompt: "Write `balanced(s)` for the brackets `()[]{}`; ignore other characters.", 
    starter: r`def balanced(s):
    return s.count("(") == s.count(")")`,
    solution: r`def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack`,
    tests: r`assert balanced("a[{()}]")
assert not balanced("([)]")
assert not balanced("(") and not balanced(")")` }],
  interview: [{ q: "Why a stack for bracket matching?", weak: "Because it is fast.", strong: "The most recently opened bracket must close first, which is exactly last in, first out. At the end the stack must be empty.", points: ["LIFO order", "empty at end"] }],
  apply: [["Developer tools", "Parsing code."], ["Education", "Checking formulas."], ["Legal", "Nested clause numbering."]],
  cards: [["Stack order?", "Last in, first out."], ["Python stack?", "A list with append and pop."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
