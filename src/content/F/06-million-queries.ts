import { c, r } from '../schema';
export default c({
  title: "A million queries a day",
  depth: "conceptual",
  understand: {
    what: "Sizing a system from daily volume: requests per second, tokens, cost and capacity.",
    why: "Numbers decide whether caching, queues and rate limits are needed.",
    how: "A million a day is about 12 a second on average; plan for a peak several times higher, then estimate tokens, concurrency and spend.",
    when: "Capacity and cost estimates.",
    misleads: "Averages hide peaks; provider rate limits are often the first wall.",
  },
  practice: [
    { kind: "python", prompt: "Write `sizing(per_day, peak_factor, seconds_each)` returning `(peak_rps, in_flight)` rounded up.", 
      starter: r`def sizing(per_day, peak_factor, seconds_each):
    return (per_day, seconds_each)`,
      solution: r`from math import ceil
def sizing(per_day, peak_factor, seconds_each):
    rps = per_day / 86400 * peak_factor
    return (ceil(rps), ceil(rps * seconds_each))`,
      tests: r`assert sizing(1_000_000, 5, 2) == (58, 116)` },
  ],
  interview: [{ q: "Estimate the load for a million queries a day.", weak: "A million servers.",
    strong: "About 12 per second average, maybe 50 to 100 at peak; with 2 seconds each that is 100 to 200 in flight; then tokens per request times price, and caching and routing to reduce it.",
    points: ["average and peak", "concurrency", "cost"] }],
  cards: [["Concurrency from rate and latency?", "Requests per second times seconds each."], ["A million a day per second?", "About 12."]],
});
