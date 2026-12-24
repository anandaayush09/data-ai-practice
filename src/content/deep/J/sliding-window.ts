import { d, r } from '../../schema';
export default d({
  teach: "For questions about a **contiguous** stretch of a sequence, keep a window and adjust it instead of recomputing every stretch.\n\n### Fixed size\nAdd the entering item and remove the leaving one. The sum or count of the window updates in constant time.\n\n### Variable size\nGrow by moving the right end. While the window breaks the rule, shrink from the left. Record the best answer at the right moment: for a **longest** valid window after shrinking, for a **shortest** valid window while shrinking.\n\nEach item enters once and leaves once, so the whole thing is linear even though there is a loop inside a loop.\n\n### State\nKeep just enough about the window: a running sum, a set of characters, a count dict, or a count of how many requirements are met. Delete entries whose count reaches zero if the number of distinct items matters.\n\n### When it does not apply\nShrinking must help in a predictable way. With negative numbers, removing an item can raise the sum, so \"sum at least k\" no longer works with a simple window. Use prefix sums instead.\n\n### Exactly k\n\"Exactly k distinct\" is often easier as \"at most k\" minus \"at most k minus 1\".\n\n### Window maximum\nFor the largest value in each window, keep a deque of indices whose values are decreasing; the front is the answer.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`def longest_under(nums, limit):
    left = total = best = 0
    for right, n in enumerate(nums):
        total += n
        while total > limit:
            total -= nums[left]
            left += 1
        best = max(best, right - left + 1)
        print(f'right={right} window={nums[left:right + 1]} sum={total}')
    return best
print(longest_under([4, 2, 1, 7, 1, 1], 8))`,
      output: "right=0 window=[4] sum=4\nright=1 window=[4, 2] sum=6\nright=2 window=[4, 2, 1] sum=7\nright=3 window=[1, 7] sum=8\nright=4 window=[7, 1] sum=8\nright=5 window=[1, 1] sum=2\n3",
      steps: ["The right end takes in one number at a time.", "While the sum is over the limit, numbers leave from the left.", "After shrinking, the window is valid and its length is compared with the best.", "All numbers are positive, which is what makes shrinking work."] },
  practice: [
    { kind: "python", prompt: "Write `max_sum(nums, k)`: the largest sum of `k` neighbouring items, or `None` if there are fewer than `k`.",
      starter: r`def max_sum(nums, k):
    return sum(nums[:k])`,
      solution: r`def max_sum(nums, k):
    if len(nums) < k:
        return None
    total = best = sum(nums[:k])
    for i in range(k, len(nums)):
        total += nums[i] - nums[i - k]
        best = max(best, total)
    return best`,
      tests: r`assert max_sum([2, 1, 5, 1, 3, 2], 3) == 9
assert max_sum([-5, -2, -3], 2) == -5
assert max_sum([1], 2) is None` },
    { kind: "python", prompt: "Write `min_length(nums, target)`: the length of the shortest run of positive numbers with sum at least `target`, or 0.",
      starter: r`def min_length(nums, target):
    return len(nums)`,
      solution: r`def min_length(nums, target):
    left = total = 0
    best = 0
    for right, n in enumerate(nums):
        total += n
        while total >= target:
            length = right - left + 1
            best = length if not best else min(best, length)
            total -= nums[left]
            left += 1
    return best`,
      tests: r`assert min_length([2, 3, 1, 2, 4, 3], 7) == 2
assert min_length([1, 1], 5) == 0
assert min_length([8], 7) == 1` },
    { kind: "python", prompt: "`longest_two_distinct(s)` should give the longest substring with at most two distinct characters. It leaves characters with count 0 in the dict, so the window shrinks too far. Fix it.", bug: true,
      starter: r`def longest_two_distinct(s):
    count, left, best = {}, 0, 0
    for right, c in enumerate(s):
        count[c] = count.get(c, 0) + 1
        while len(count) > 2 and left <= right:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
      solution: r`def longest_two_distinct(s):
    count, left, best = {}, 0, 0
    for right, c in enumerate(s):
        count[c] = count.get(c, 0) + 1
        while len(count) > 2:
            count[s[left]] -= 1
            if count[s[left]] == 0:
                del count[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best`,
      tests: r`assert longest_two_distinct('eceba') == 3
assert longest_two_distinct('ccaabbb') == 5
assert longest_two_distinct('') == 0` },
  ],
  held: { kind: "python", prompt: "Write `window_max(nums, k)`: the maximum of each window of size `k`, using a deque of indices.",
      starter: r`def window_max(nums, k):
    return []`,
      solution: r`from collections import deque
def window_max(nums, k):
    q, out = deque(), []
    for i, n in enumerate(nums):
        while q and nums[q[-1]] <= n:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(nums[q[0]])
    return out`,
      tests: r`assert window_max([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]
assert window_max([4], 1) == [4]` },
  interview: [
    { q: "Explain the sliding window pattern.",
      weak: "You use a window over the array.",
      strong: "For contiguous subarrays or substrings I move the right end forward and the left end only when the window breaks the condition, updating the state incrementally. Each element enters and leaves once, so it is linear.",
      points: ["contiguous", "incremental state", "linear because each moves forward only"],
      followups: [["Why linear despite the nested loop?", "The left pointer only moves forward, at most n times in total."], ["With negative numbers?", "Shrinking no longer reduces the sum reliably, so I use prefix sums with a map."], ["A stream that never ends?", "The same window works, holding only its own items."]] },
    { q: "How do you compute a moving average efficiently?",
      weak: "Sum the last k each time.",
      strong: "Keep a running sum and a deque of the last k values, adding the new and subtracting the one that leaves.",
      points: ["running sum", "constant per item"] },
  ],
  checked: {"source": "Python documentation: collections.deque", "url": "https://docs.python.org/3/library/collections.html", "date": "24 December 2026"},
});
