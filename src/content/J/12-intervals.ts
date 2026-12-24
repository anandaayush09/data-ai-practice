import { c, r } from '../schema';
export default c({
  title: "Intervals",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Ranges with a start and end; usually sorted by start and merged or counted.", why: "Calendars, bookings and sessions are intervals.", how: "Sort, then compare each start with the current end.", when: "Overlaps, gaps, rooms needed.", misleads: "Decide whether touching ends overlap." },
  practice: [{ kind: "python", prompt: "Write `merge(intervals)`: merge overlapping or touching `(start, end)` pairs.", 
    starter: r`def merge(intervals):
    return intervals`,
    solution: r`def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out`,
    tests: r`assert merge([(5, 7), (1, 3), (2, 4), (7, 9)]) == [(1, 4), (5, 9)]
assert merge([(1, 10), (2, 3)]) == [(1, 10)]
assert merge([]) == []` }],
  interview: [{ q: "How do you find how many meeting rooms are needed?", weak: "Count the meetings.", strong: "Sort starts and ends separately, or keep a heap of end times; the peak number running at once is the answer.", points: ["sort by time", "peak overlap"] }],
  apply: [["Healthcare", "Theatre bookings."], ["Voice agents", "Concurrent calls."], ["HR", "Shift coverage."]],
  cards: [["First step?", "Sort by start."], ["When do two overlap?", "Each starts before the other ends."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
