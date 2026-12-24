import { c, r } from '../schema';
export default c({
  title: "Binary search",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Halving a sorted range until the target or boundary is found.", why: "O(log n), and works on answers as well as arrays.", how: "Keep an invariant about the two ends; use the standard library bisect when possible.", when: "Sorted data or a yes/no condition that flips once.", misleads: "Off-by-one errors and infinite loops come from unclear invariants." },
  practice: [{ kind: "python", prompt: "Write `first_at_least(nums, x)`: the first index with `nums[i] >= x`, or `len(nums)`. No bisect.", 
    starter: r`def first_at_least(nums, x):
    return 0`,
    solution: r`def first_at_least(nums, x):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    tests: r`assert first_at_least([1, 3, 3, 5], 3) == 1
assert first_at_least([1, 3], 9) == 2
assert first_at_least([], 1) == 0` }],
  interview: [{ q: "Where else does binary search apply?", weak: "Only for finding a number in a list.", strong: "Anywhere a condition is false then true over an ordered range: the first failing build, the smallest capacity that works.", points: ["monotonic condition", "log n"] }],
  apply: [["Developer tools", "Finding the commit that broke a build."], ["Logistics", "Smallest truck size that finishes in time."], ["Banking", "Finding a threshold."]],
  cards: [["Cost?", "O(log n)."], ["Python module?", "bisect."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
