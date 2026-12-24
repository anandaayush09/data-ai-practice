import { c, r } from '../schema';
export default c({
  title: "Sliding window",
  depth: "working",
  level: { da: 0 },
  understand: { what: "A contiguous range whose ends move forward while you maintain a summary of it.", why: "Avoids recomputing every subarray.", how: "Extend the right end; while the window breaks the rule, move the left end.", when: "Longest or shortest substring or subarray questions.", misleads: "With negative numbers, shrinking no longer reliably reduces a sum." },
  practice: [{ kind: "python", prompt: "Write `longest_unique(s)`: length of the longest substring without repeated characters.", 
    starter: r`def longest_unique(s):
    return len(set(s))`,
    solution: r`def longest_unique(s):
    last, left, best = {}, 0, 0
    for i, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = i
        best = max(best, i - left + 1)
    return best`,
    tests: r`assert longest_unique("abcabcbb") == 3
assert longest_unique("abba") == 2
assert longest_unique("pwwkew") == 3
assert longest_unique("") == 0` }],
  interview: [{ q: "Explain the sliding window pattern.", weak: "You slide through the array.", strong: "Keep a window that satisfies a condition: grow on the right, shrink on the left when it fails. Each element enters and leaves once, so it is linear.", points: ["grow and shrink", "each element twice at most"] }],
  apply: [["Voice agents", "Longest stretch without silence."], ["Cybersecurity", "Requests within a time window."], ["E-commerce", "Best consecutive sales days."]],
  cards: [["Why is it O(n)?", "Each element is added and removed once."], ["What triggers shrinking?", "The window breaking the rule."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
