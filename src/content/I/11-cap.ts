import { c } from '../schema';
export default c({
  title: "CAP",
  depth: "awareness",
  understand: {
    what: "When the network splits a distributed store, it must choose between answering with possibly stale data and refusing to answer to stay consistent.",
  },
  interview: [{ q: "What does CAP say?", weak: "Pick any two of three always.",
    strong: "Partitions happen, so during one you trade consistency against availability; otherwise the trade is between consistency and latency.",
    points: ["only during a partition"] }],
  cards: [["A case that needs consistency?", "Account balances."]],
  more: "Designing Data-Intensive Applications.",
});
