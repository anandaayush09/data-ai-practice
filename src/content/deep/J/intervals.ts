import { d, r } from '../../schema';
export default d({
  teach: "Meetings, bookings, sessions and date ranges are intervals. Nearly every question starts by **sorting**.\n\n### Overlap\nTwo intervals overlap when each starts before the other ends: `a.start < b.end and b.start < a.end`. Decide first whether touching ends, such as 10:00 to 11:00 and 11:00 to 12:00, count. Half-open intervals, start included and end excluded, make them not overlap and avoid double counting.\n\n### Merging\nSort by start. Keep the current merged interval; if the next starts before it ends, extend the end to the **maximum** of the two, since the next may lie entirely inside. Otherwise begin a new one.\n\n### Most at once\nTurn each interval into two events: +1 at the start and -1 at the end. Sort and take a running total; its peak is the number of rooms needed. At equal times process ends before starts if touching does not overlap. A heap of end times does the same job.\n\n### Most that fit\nTo choose the largest number of non-overlapping intervals, sort by **end** and take each one that starts after the last chosen ended. Taking the earliest finisher leaves the most room.\n\n### Gaps\nAfter merging, the free time is the space between neighbours.\n\n### In SQL\nThe same ideas appear as \"gaps and islands\": compare each start with the running maximum of earlier ends.\n\n### Cost\nSorting dominates: n log n.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`meetings = [(9, 10), (9.5, 12), (10, 11), (11, 13), (14, 15)]
events = sorted([(s, 1) for s, e in meetings] + [(e, -1) for s, e in meetings])
running = peak = 0
for t, change in events:
    running += change
    peak = max(peak, running)
    print(t, change, 'in use', running)
print('rooms needed', peak)`,
      output: "9 1 in use 1\n9.5 1 in use 2\n10 -1 in use 1\n10 1 in use 2\n11 -1 in use 1\n11 1 in use 2\n12 -1 in use 1\n13 -1 in use 0\n14 1 in use 1\n15 -1 in use 0\nrooms needed 2",
      steps: ["Each meeting adds a start event and an end event.", "Sorting puts an end before a start at the same time, because -1 sorts before 1.", "The running total is how many rooms are busy.", "Its highest value is the number of rooms needed."] },
  practice: [
    { kind: "python", prompt: "Write `max_non_overlapping(intervals)`: the most intervals that can be chosen with none overlapping; touching is allowed.",
      starter: r`def max_non_overlapping(intervals):
    return len(intervals)`,
      solution: r`def max_non_overlapping(intervals):
    count, end = 0, float('-inf')
    for s, e in sorted(intervals, key=lambda i: i[1]):
        if s >= end:
            count, end = count + 1, e
    return count`,
      tests: r`assert max_non_overlapping([(1, 10), (2, 3), (3, 4), (4, 5)]) == 3
assert max_non_overlapping([(1, 2), (1, 2)]) == 1
assert max_non_overlapping([]) == 0` },
    { kind: "python", prompt: "Write `free_slots(busy, start, end)`: the gaps between `start` and `end` not covered by any busy interval.",
      starter: r`def free_slots(busy, start, end):
    return [(start, end)]`,
      solution: r`def free_slots(busy, start, end):
    out, at = [], start
    for s, e in sorted(busy):
        if s > at and at < end:
            out.append((at, min(s, end)))
        at = max(at, e)
    if at < end:
        out.append((at, end))
    return out`,
      tests: r`assert free_slots([(10, 11), (9, 10), (13, 14), (10, 12)], 8, 17) == [(8, 9), (12, 13), (14, 17)]
assert free_slots([], 1, 2) == [(1, 2)]
assert free_slots([(0, 9)], 1, 5) == []` },
    { kind: "python", prompt: "`covered(intervals)` should return the total length covered. It adds every length, counting overlaps twice. Fix it.", bug: true,
      starter: r`def covered(intervals):
    return sum(e - s for s, e in intervals)`,
      solution: r`def covered(intervals):
    total, end = 0, float('-inf')
    for s, e in sorted(intervals):
        if e > end:
            total += e - max(s, end)
            end = e
    return total`,
      tests: r`assert covered([(1, 4), (2, 6), (8, 9)]) == 6
assert covered([(1, 10), (2, 3)]) == 9
assert covered([]) == 0` },
  ],
  held: { kind: "python", prompt: "Write `conflicts(a, b)`: pairs `(i, j)` where half-open intervals `a[i]` and `b[j]` overlap, ordered by i then j.",
      starter: r`def conflicts(a, b):
    return []`,
      solution: r`def conflicts(a, b):
    return [(i, j) for i, (s1, e1) in enumerate(a) for j, (s2, e2) in enumerate(b) if s1 < e2 and s2 < e1]`,
      tests: r`assert conflicts([(1, 3), (5, 8)], [(3, 5), (2, 6), (7, 9)]) == [(0, 1), (1, 1), (1, 2)]
assert conflicts([], [(1, 2)]) == []` },
  interview: [
    { q: "How do you find how many meeting rooms are needed?",
      weak: "Count the meetings.",
      strong: "Make start and end events, sort them with ends before starts at equal times, and track the running count; the peak is the answer. A heap of end times works too.",
      points: ["events or heap", "tie rule", "n log n"],
      followups: [["Do back-to-back meetings share a room?", "Yes if intervals are half open; I confirm that rule."], ["Which room does each get?", "Use a heap of (end time, room) and reuse the room that frees first."], ["Bookings arrive live.", "Keep intervals in a sorted structure, or use a database exclusion constraint to reject overlaps."]] },
    { q: "When do two intervals overlap?",
      weak: "When one starts inside the other in one direction.",
      strong: "When a starts before b ends and b starts before a ends. It covers all cases including containment.",
      points: ["symmetric test", "endpoint rule"] },
  ],
  checked: {"source": "PostgreSQL documentation: Range types and overlap", "url": "https://www.postgresql.org/docs/current/rangetypes.html", "date": "24 December 2026"},
});
