import { c, r } from '../schema';
export default c({
  title: "Fast and slow pointers",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Two pointers moving at different speeds through a linked structure.", why: "Finds cycles and middles without extra memory.", how: "Fast moves two steps, slow one; if they meet there is a cycle.", when: "Linked lists and repeated-state sequences.", misleads: "Forgetting to check that fast and its next exist causes errors." },
  practice: [{ kind: "python", prompt: "Write `has_cycle(nxt, start)` where `nxt` maps a node to the next node or None.", 
    starter: r`def has_cycle(nxt, start):
    return False`,
    solution: r`def has_cycle(nxt, start):
    slow = fast = start
    while fast is not None and nxt.get(fast) is not None:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            return True
    return False`,
    tests: r`assert has_cycle({1: 2, 2: 3, 3: 2}, 1)
assert not has_cycle({1: 2, 2: None}, 1)
assert has_cycle({1: 1}, 1)` }],
  interview: [{ q: "How do you detect a cycle with no extra memory?", weak: "Keep a set of visited nodes.", strong: "Floyd's two pointers: one moves one step, the other two. In a cycle the fast one catches the slow one; otherwise it reaches the end.", points: ["two speeds", "constant memory"] }],
  apply: [["Developer tools", "Circular dependencies."], ["Logistics", "Routing loops."], ["Company knowledge search", "Redirect loops in links."]],
  cards: [["Extra memory?", "O(1)."], ["What if fast reaches None?", "There is no cycle."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
