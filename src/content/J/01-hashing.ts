import { c, r } from '../schema';
export default c({
  title: "Hashing",
  depth: "working",
  level: { da: 0 },
  understand: { what: "A dict or set gives average constant-time lookup by key.", why: "It turns many nested loops into one pass.", how: "Store what you have seen, keyed by what you will look for next.", when: "Pairs, counts, duplicates, grouping.", misleads: "Order and memory cost matter; worst-case lookups are not constant." },
  practice: [{ kind: "python", prompt: "Write `two_sum(nums, target)` returning indices `(i, j)` with `i < j` that sum to target, or None, in one pass.", 
    starter: r`def two_sum(nums, target):
    return None`,
    solution: r`def two_sum(nums, target):
    seen = {}
    for j, x in enumerate(nums):
        if target - x in seen:
            return (seen[target - x], j)
        seen[x] = j`,
    tests: r`assert two_sum([2, 7, 11], 9) == (0, 1)
assert two_sum([3, 3], 6) == (0, 1)
assert two_sum([1], 2) is None` }],
  interview: [{ q: "How do you find two numbers that add to a target?", weak: "Try every pair.", strong: "One pass with a dict from value to index: for each number check whether its complement was seen. O(n) time and O(n) space, against O(n squared) for all pairs.", points: ["complement lookup", "O(n) time and space"] }],
  apply: [["E-commerce", "Matching two items to a voucher amount."], ["Banking", "Pairing debit and credit entries."], ["Cybersecurity", "Spotting repeated request signatures."]],
  cards: [["Average dict lookup cost?", "O(1)."], ["Why store as you go?", "So an element is not paired with itself."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
