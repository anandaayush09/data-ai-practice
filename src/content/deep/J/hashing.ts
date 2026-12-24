import { d, r } from '../../schema';
export default d({
  teach: "Hashing turns \"have I seen this?\" from a scan into a single step. It is the first idea to try when a brute force compares every pair.\n\n### The pattern\nWalk the input once and keep a dict or set of what you have seen. For each item, ask the map for the thing that would complete the answer, then add the item.\n\nAsk before adding. Otherwise an item can pair with itself.\n\n### What to store\n- A **set** to answer whether something exists.\n- A dict of **value to index** to report positions.\n- A dict of **key to count** for frequencies.\n- A dict of **signature to list** to group things that are equivalent, such as words with the same sorted letters.\n\nChoosing the key is the whole trick: it should be equal for exactly the items you want to treat as the same.\n\n### Costs\nAverage constant time per lookup, so one pass is linear. You pay with memory proportional to the number of distinct keys. If the input is sorted, two pointers can do it with none.\n\n### Prefix sums\nStore the running totals seen so far. A stretch of the array sums to `k` exactly when `total - k` was an earlier total. This counts subarrays in one pass, and works with negative numbers, where a sliding window does not.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def count_subarrays(nums, k):
    seen = {0: 1}
    total = found = 0
    for n in nums:
        total += n
        found += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
        print(f'n={n} total={total} found={found}')
    return found
print(count_subarrays([1, 2, -1, 2, 1], 3))`,
      output: "n=1 total=1 found=0\nn=2 total=3 found=1\nn=-1 total=2 found=1\nn=2 total=4 found=2\nn=1 total=5 found=3\n3",
      steps: ["`seen` counts how often each running total has appeared, starting with the empty total 0.", "At each step, an earlier total equal to `total - k` marks a subarray with sum k.", "The negative number causes no difficulty.", "One pass finds all of them."] },
  practice: [
    { kind: "python", prompt: "Write `first_unique(s)`: the index of the first character that appears once, or -1.",
      starter: r`def first_unique(s):
    return 0`,
      solution: r`def first_unique(s):
    count = {}
    for c in s:
        count[c] = count.get(c, 0) + 1
    for i, c in enumerate(s):
        if count[c] == 1:
            return i
    return -1`,
      tests: r`assert first_unique('swiss') == 1
assert first_unique('aabb') == -1
assert first_unique('') == -1` },
    { kind: "python", prompt: "Write `group_anagrams(words)`: lists of words with the same letters, each list and the list of lists in first-seen order.",
      starter: r`def group_anagrams(words):
    return [words]`,
      solution: r`def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault(''.join(sorted(w)), []).append(w)
    return list(groups.values())`,
      tests: r`assert group_anagrams(['eat', 'tan', 'ate', 'nat', 'bat']) == [['eat', 'ate'], ['tan', 'nat'], ['bat']]
assert group_anagrams([]) == []` },
    { kind: "python", prompt: "`longest_consecutive(nums)` should return the length of the longest run of consecutive integers in linear time. It starts a count from every number, which is quadratic, and the test uses a long run. Start only at the beginning of a run.", bug: true,
      starter: r`def longest_consecutive(nums):
    values = set(nums)
    best = 0
    for n in values:
        length = 1
        while n + length in values:
            length += 1
        best = max(best, length)
    return best`,
      solution: r`def longest_consecutive(nums):
    values = set(nums)
    best = 0
    for n in values:
        if n - 1 in values:
            continue
        length = 1
        while n + length in values:
            length += 1
        best = max(best, length)
    return best`,
      tests: r`steps = 0
class N(int):
    def __add__(self, o):
        global steps
        steps += 1
        if steps > 3000:
            raise AssertionError('quadratic')
        return N(int(self) + o)
    def __sub__(self, o):
        return N(int(self) - o)
assert longest_consecutive([N(i) for i in range(600)]) == 600
assert longest_consecutive([100, 4, 200, 1, 3, 2]) == 4
assert longest_consecutive([]) == 0` },
  ],
  held: { kind: "python", prompt: "Write `pairs_with_difference(nums, k)`: how many distinct value pairs `(a, a + k)` exist, for `k >= 0`.",
      starter: r`def pairs_with_difference(nums, k):
    return 0`,
      solution: r`def pairs_with_difference(nums, k):
    count = {}
    for n in nums:
        count[n] = count.get(n, 0) + 1
    if k == 0:
        return sum(1 for c in count.values() if c > 1)
    return sum(1 for n in count if n + k in count)`,
      tests: r`assert pairs_with_difference([3, 1, 4, 1, 5], 2) == 2
assert pairs_with_difference([1, 1, 1, 2], 0) == 1
assert pairs_with_difference([], 1) == 0` },
  interview: [
    { q: "How do you find two numbers that add to a target?",
      weak: "Two loops over all pairs.",
      strong: "One pass with a map from value to index: for each number I look up target minus it, and return if found, else store it. Linear time and linear space. If sorted, two pointers use constant space.",
      points: ["one pass map", "check before insert", "costs"],
      followups: [["What about duplicates?", "Checking before inserting means two equal numbers pair correctly and one number never pairs with itself."], ["Return all distinct pairs?", "Keep a set of seen values and a set of reported pairs."], ["The data does not fit in memory.", "Sort externally and use two pointers, or partition by hash so that complements land together."]] },
    { q: "What is the worst case of a hash lookup?",
      weak: "Always constant.",
      strong: "Linear, when many keys collide. On average it is constant with a good hash and a table that resizes.",
      points: ["collisions", "average"] },
  ],
  checked: {"source": "Python documentation: Built-in Types: dict and set", "url": "https://docs.python.org/3/library/stdtypes.html", "date": "24 December 2026"},
});
