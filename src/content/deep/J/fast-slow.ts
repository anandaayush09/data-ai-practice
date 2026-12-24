import { d, r } from '../../schema';
export default d({
  teach: "Two pointers move through a linked structure at different speeds. It answers questions about cycles and positions using constant memory.\n\n### Cycle detection\nMove one pointer one step and the other two. If there is no cycle, the fast one reaches the end. If there is, the fast one gains one step on the slow one each turn, so inside the loop they must meet.\n\n### Where the cycle starts\nAfter they meet, put one pointer back at the start and move both one step at a time. They meet at the first node of the cycle. It works because the distance from the start to the entry equals the remaining distance round the loop.\n\n### The middle\nWhen the fast pointer reaches the end, the slow one is halfway. Decide which middle you want for an even length, and say so.\n\n### Kth from the end\nMove one pointer k steps ahead, then move both together until the leader reaches the end.\n\n### Beyond linked lists\nAny rule that maps a value to the next value forms such a chain: repeatedly summing squared digits, or an array where each entry is an index. Finding a duplicate number in an array of size n plus 1 is a cycle problem.\n\n### Care\nCheck that the next node exists before stepping twice. A set of visited nodes is simpler and is a fine first answer; this method is what you offer when memory must be constant.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def cycle_start(nxt, start):
    slow = fast = start
    steps = 0
    while fast is not None and nxt.get(fast) is not None:
        slow, fast = nxt[slow], nxt[nxt[fast]]
        steps += 1
        if slow == fast:
            print('met at', slow, 'after', steps, 'steps')
            slow = start
            while slow != fast:
                slow, fast = nxt[slow], nxt[fast]
            return slow
chain = {1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 3}
print('cycle starts at', cycle_start(chain, 1))`,
      output: "met at 5 after 4 steps\ncycle starts at 3",
      steps: ["The chain goes 1, 2, 3, 4, 5, 6 and back to 3.", "The fast pointer moves twice as far and catches the slow one inside the loop.", "One pointer returns to the start; both then move one step at a time.", "They meet at node 3, where the loop begins."] },
  practice: [
    { kind: "python", prompt: "Write `middle(nxt, start)`: the middle node; for an even length the second of the two.",
      starter: r`def middle(nxt, start):
    return start`,
      solution: r`def middle(nxt, start):
    slow = fast = start
    while fast is not None and nxt.get(fast) is not None:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
    return slow`,
      tests: r`assert middle({1: 2, 2: 3, 3: 4, 4: 5, 5: None}, 1) == 3
assert middle({1: 2, 2: 3, 3: 4, 4: None}, 1) == 3
assert middle({7: None}, 7) == 7` },
    { kind: "python", prompt: "Write `kth_from_end(nxt, start, k)` with `k=1` meaning the last node; `None` if the chain is shorter than `k`.",
      starter: r`def kth_from_end(nxt, start, k):
    return None`,
      solution: r`def kth_from_end(nxt, start, k):
    lead = start
    for _ in range(k):
        if lead is None:
            return None
        lead = nxt.get(lead)
    node = start
    while lead is not None:
        node, lead = nxt[node], nxt.get(lead)
    return node`,
      tests: r`n = {1: 2, 2: 3, 3: None}
assert kth_from_end(n, 1, 1) == 3 and kth_from_end(n, 1, 3) == 1
assert kth_from_end(n, 1, 4) is None` },
    { kind: "python", prompt: "`is_happy(n)` repeatedly replaces n with the sum of its squared digits and returns True if it reaches 1. It loops forever for unhappy numbers; the test limits the steps. Detect the cycle.", bug: true,
      starter: r`def step(n):
    return sum(int(d) ** 2 for d in str(n))

def is_happy(n):
    for _ in range(10_000):
        if n == 1:
            return True
        n = step(n)
    raise RuntimeError('never ends')`,
      solution: r`def step(n):
    return sum(int(d) ** 2 for d in str(n))

def is_happy(n):
    slow, fast = n, step(n)
    while fast != 1 and slow != fast:
        slow, fast = step(slow), step(step(fast))
    return fast == 1`,
      tests: r`assert is_happy(19) is True
assert is_happy(2) is False
assert is_happy(1) is True` },
  ],
  held: { kind: "python", prompt: "Write `find_duplicate(nums)`: `nums` holds values 1..n in a list of length n+1 with one value repeated. Use constant extra memory and do not change the list.",
      starter: r`def find_duplicate(nums):
    return nums[0]`,
      solution: r`def find_duplicate(nums):
    slow = fast = nums[0]
    while True:
        slow, fast = nums[slow], nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow, fast = nums[slow], nums[fast]
    return slow`,
      tests: r`assert find_duplicate([1, 3, 4, 2, 2]) == 2
assert find_duplicate([3, 1, 3, 4, 2]) == 3
assert find_duplicate([1, 1]) == 1` },
  interview: [
    { q: "How do you detect a cycle with no extra memory?",
      weak: "Keep a list of visited nodes.",
      strong: "Move one pointer by one and another by two. If the fast one reaches the end there is no cycle; if they meet there is. Inside a loop the gap shrinks by one each turn, so they must meet.",
      points: ["two speeds", "why they meet", "constant space"],
      followups: [["How do you find where it starts?", "Reset one pointer to the head and move both singly until they meet."], ["Time complexity?", "Linear in the number of nodes."], ["When would you use a set instead?", "When memory is fine and clarity matters, or I need to report every node visited."]] },
    { q: "What other problems use this?",
      weak: "Only linked lists.",
      strong: "Finding the middle or kth from the end, and any function iterated on its own output, such as the duplicate-number and happy-number problems.",
      points: ["middle", "functional chains"] },
  ],
  checked: {"source": "Cycle detection (Floyd) as described in standard algorithm texts; Python behaviour checked by the tests", "date": "24 December 2026"},
});
