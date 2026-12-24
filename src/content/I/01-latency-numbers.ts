import { c } from '../schema';
export default c({
  title: "Latency numbers",
  depth: "awareness",
  understand: {
    what: "Rough orders of magnitude: memory about 100 nanoseconds, SSD read about 100 microseconds, a round trip in one data centre about half a millisecond, between continents about 150 milliseconds, a model call seconds.",
  },
  interview: [{ q: "Why do latency numbers matter?", weak: "They do not.",
    strong: "They show what dominates: one model call or cross-region hop outweighs thousands of memory reads.",
    points: ["orders of magnitude"] }],
  cards: [["Memory or SSD: how far apart?", "About a thousand times."]],
  more: "Designing Data-Intensive Applications.",
});
