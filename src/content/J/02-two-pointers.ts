import { c, r } from '../schema';
export default c({
  title: "Two pointers",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Two indices moving through a sorted sequence or from both ends.", why: "Gets O(n) without extra memory.", how: "Move the pointer that can improve the answer.", when: "Sorted arrays, palindromes, merging.", misleads: "It relies on an order; on unsorted data the logic is wrong." },
  practice: [{ kind: "python", prompt: "Write `pair_sorted(nums, target)` for a sorted list, returning `(i, j)` or None, using O(1) extra space.", 
    starter: r`def pair_sorted(nums, target):
    return None`,
    solution: r`def pair_sorted(nums, target):
    i, j = 0, len(nums) - 1
    while i < j:
        s = nums[i] + nums[j]
        if s == target:
            return (i, j)
        if s < target:
            i += 1
        else:
            j -= 1`,
    tests: r`assert pair_sorted([1, 2, 4, 9], 6) == (1, 2)
assert pair_sorted([1, 2], 9) is None
assert pair_sorted([], 0) is None` }],
  interview: [{ q: "When do two pointers work?", weak: "Whenever there are two numbers.", strong: "When moving a pointer has a predictable effect, typically on sorted data: too small means move left up, too big means move right down, so no pair is missed.", points: ["monotonic effect", "sorted input", "constant space"] }],
  apply: [["Logistics", "Merging two sorted schedules."], ["Banking", "Reconciling two sorted ledgers."], ["Developer tools", "Comparing two sorted file lists."]],
  cards: [["Extra space used?", "O(1)."], ["What must be true of the data?", "Usually sorted."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
