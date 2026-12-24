import { d, r } from '../../schema';
export default d({
  teach: "Two indices move through a sequence so that each step rules out a whole set of possibilities. It usually turns a quadratic search into a linear one with no extra memory.\n\n### Three shapes\n- **From both ends**, moving inward: pair sums in sorted data, palindromes, the widest container.\n- **Same direction**, a reader and a writer: remove or compact items in place.\n- **One in each sequence**: merge two sorted lists or find what they share.\n\n### Why it is correct\nSay the reason. In a sorted pair sum, if the sum is too small, the left value is too small even with the largest remaining partner, so it can be discarded. That argument is what makes the method valid, and it fails on unsorted data.\n\n### Reader and writer\nThe writer marks where the next kept item goes. The reader visits everything. Items before the writer are always the correct answer so far: that invariant is worth saying aloud.\n\n### Loop conditions\nUse `while left < right` when two different positions are needed, and `<=` when a single item must still be examined. After finding a match, move both and skip repeats if only distinct answers are wanted.\n\n### Three numbers\nSort, fix one, and run two pointers on the rest: quadratic instead of cubic.\n\n### Merging\nWhen one list runs out, append the rest of the other.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    print('loop ended with', out, 'i', i, 'j', j)
    return out + a[i:] + b[j:]
print(merge([1, 4, 9], [2, 3, 10, 11]))`,
      output: "loop ended with [1, 2, 3, 4, 9] i 3 j 2\n[1, 2, 3, 4, 9, 10, 11]",
      steps: ["Each step takes the smaller front item and advances that pointer.", "The loop stops when either list is used up.", "The remaining tail of the other list is appended.", "Every item is handled once."] },
  practice: [
    { kind: "python", prompt: "Write `is_palindrome(s)` ignoring case and anything that is not a letter or digit, without building a reversed copy.",
      starter: r`def is_palindrome(s):
    return s == s[::-1]`,
      solution: r`def is_palindrome(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            return False
        else:
            i, j = i + 1, j - 1
    return True`,
      tests: r`assert is_palindrome('A man, a plan, a canal: Panama')
assert not is_palindrome('race a car')
assert is_palindrome('.,')` },
    { kind: "python", prompt: "Write `dedupe(nums)` for a sorted list: move the distinct values to the front in place and return how many there are.",
      starter: r`def dedupe(nums):
    return len(set(nums))`,
      solution: r`def dedupe(nums):
    write = 0
    for x in nums:
        if write == 0 or nums[write - 1] != x:
            nums[write] = x
            write += 1
    return write`,
      tests: r`d = [1, 1, 2, 2, 2, 3]
assert dedupe(d) == 3 and d[:3] == [1, 2, 3]
assert dedupe([]) == 0` },
    { kind: "python", prompt: "`three_sum(nums)` should return each distinct sorted triple summing to 0 once. It returns repeats. Fix it without converting to a set at the end.", bug: true,
      starter: r`def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums)):
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
    return out`,
      solution: r`def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums)):
        if i and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return out`,
      tests: r`assert three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]]
assert three_sum([0, 0, 0, 0]) == [[0, 0, 0]]
assert three_sum([-2, 0, 0, 2, 2]) == [[-2, 0, 2]]` },
  ],
  held: { kind: "python", prompt: "Write `intersect(a, b)`: the distinct values present in both sorted lists, using two pointers.",
      starter: r`def intersect(a, b):
    return []`,
      solution: r`def intersect(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            if not out or out[-1] != a[i]:
                out.append(a[i])
            i += 1
            j += 1
    return out`,
      tests: r`assert intersect([1, 2, 2, 3, 5], [2, 2, 5, 7]) == [2, 5]
assert intersect([], [1]) == []` },
  interview: [
    { q: "When do two pointers work?",
      weak: "On any array problem.",
      strong: "When moving a pointer can safely discard possibilities: sorted data for pair sums, symmetric checks from both ends, in-place compaction with a reader and writer, and merging sorted sequences. I state why a step loses no answer.",
      points: ["a discard argument", "sorted or symmetric", "invariant"],
      followups: [["What if the data is unsorted?", "Sort first if positions do not matter, or use a hash map."], ["Why is three-sum quadratic?", "A linear two-pointer pass for each fixed first element."], ["Container with most water: which pointer moves?", "The shorter side, since keeping it cannot give a larger area with a smaller width."]] },
    { q: "What is the space cost of in-place compaction?",
      weak: "Linear.",
      strong: "Constant: only the two indices, at the price of changing the input, which I would confirm is allowed.",
      points: ["constant", "mutates input"] },
  ],
  checked: {"source": "Python documentation: Sorting HOWTO", "url": "https://docs.python.org/3/howto/sorting.html", "date": "24 December 2026"},
});
