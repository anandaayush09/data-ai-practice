import { d, r } from '../../schema';
export default d({
  teach: "Halve the search space each step. It works on any sequence or range where a yes or no question flips **once**: all no, then all yes.\n\n### One reliable template\nLook for the first position where the condition is true. Keep `lo` and `hi`, with the answer in `[lo, hi]`.\n\n`while lo < hi: mid = (lo + hi) // 2; if condition(mid): hi = mid; else: lo = mid + 1`\n\nAt the end `lo == hi` is the answer. Because `mid` rounds down, both branches shrink the range, so it cannot loop forever.\n\n### Variants from one idea\n- First item at least x: condition `a[mid] >= x`.\n- First item greater than x: condition `a[mid] > x`.\n- Count of x: the difference of those two.\n\nPython's `bisect_left` and `bisect_right` do exactly these.\n\n### Searching on the answer\nOften there is no array. To find the smallest capacity that ships all parcels in five days, test a capacity: feasible or not. Feasibility flips once, so binary search between the obvious bounds.\n\n### Rotated or peaked arrays\nFind which half is ordered, or which way the slope goes, and keep the half that must hold the answer.\n\n### Cost\nAbout log base 2 of n steps: twenty for a million items. Sorting first costs n log n, so it pays off when you search many times.\n\n### Care\nState the invariant, check the empty case and a two-element case by hand.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def smallest_capacity(weights, days):
    def needed(cap):
        d, load = 1, 0
        for w in weights:
            if load + w > cap:
                d, load = d + 1, 0
            load += w
        return d
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        ok = needed(mid) <= days
        print(f'range {lo}-{hi}: try {mid} -> {needed(mid)} days')
        lo, hi = (lo, mid) if ok else (mid + 1, hi)
    return lo
print(smallest_capacity([3, 2, 2, 4, 1, 4], 3))`,
      output: "range 4-16: try 10 -> 2 days\nrange 4-10: try 7 -> 3 days\nrange 4-7: try 5 -> 4 days\nrange 6-7: try 6 -> 3 days\n6",
      steps: ["The capacity lies between the heaviest parcel and the total weight.", "For a trial capacity we count the days needed.", "If it fits in three days, try smaller; if not, go larger.", "No sorted array is involved: the yes or no answer is what is ordered."] },
  practice: [
    { kind: "python", prompt: "Write `count_of(nums, x)` for a sorted list, in logarithmic time, without `list.count`.",
      starter: r`def count_of(nums, x):
    return 0`,
      solution: r`from bisect import bisect_left, bisect_right
def count_of(nums, x):
    return bisect_right(nums, x) - bisect_left(nums, x)`,
      tests: r`assert count_of([1, 2, 2, 2, 3], 2) == 3
assert count_of([1, 3], 2) == 0
assert count_of([], 1) == 0` },
    { kind: "python", prompt: "Write `int_sqrt(n)`: the largest integer whose square is at most `n`, for `n >= 0`, without `math`.",
      starter: r`def int_sqrt(n):
    return n // 2`,
      solution: r`def int_sqrt(n):
    lo, hi = 0, n + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid * mid > n:
            hi = mid
        else:
            lo = mid + 1
    return lo - 1`,
      tests: r`assert [int_sqrt(n) for n in (0, 1, 3, 4, 15, 16, 10**12)] == [0, 1, 1, 2, 3, 4, 10**6]` },
    { kind: "python", prompt: "`rotated_min(nums)` finds the smallest item of a sorted list that was rotated. It loses the answer when `mid` itself is smallest. Fix it.", bug: true,
      starter: r`def rotated_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
    return nums[lo]`,
      solution: r`def rotated_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
      tests: r`for base in ([1, 2, 3, 4, 5], [10, 20], [7]):
    for k in range(len(base)):
        assert rotated_min(base[k:] + base[:k]) == base[0]` },
  ],
  held: { kind: "python", prompt: "Write `peak(nums)`: the index of any item larger than its neighbours, in logarithmic time. Neighbouring items differ.",
      starter: r`def peak(nums):
    return 0`,
      solution: r`def peak(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      tests: r`for a in ([1, 2, 3, 1], [3, 2, 1], [1, 2, 3], [5], [1, 2, 1, 3, 5, 6, 4]):
    i = peak(a)
    assert (i == 0 or a[i] > a[i - 1]) and (i == len(a) - 1 or a[i] > a[i + 1])` },
  interview: [
    { q: "Where else does binary search apply?",
      weak: "Only on sorted arrays.",
      strong: "Anywhere a condition changes once from false to true: smallest feasible capacity or speed, first bad version, threshold tuning. I search the range of answers and test each with a feasibility function.",
      points: ["monotonic condition", "search on the answer"],
      followups: [["How do you avoid infinite loops?", "Make each branch shrink the range, and check the two-element case."], ["What is the cost of search on answers?", "The cost of one feasibility check times the logarithm of the range."], ["Is it worth sorting to search once?", "No, a linear scan is cheaper than sorting."]] },
    { q: "What does bisect_left return?",
      weak: "The index of the value.",
      strong: "The first position where the value could be inserted keeping order, which is the first item not less than it, or the length if all are smaller.",
      points: ["insertion point", "may not be present"] },
  ],
  checked: {"source": "Python documentation: bisect, array bisection algorithm", "url": "https://docs.python.org/3/library/bisect.html", "date": "24 December 2026"},
});
