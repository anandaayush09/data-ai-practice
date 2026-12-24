import { c } from '../schema';
export default c({
  title: "Microservices",
  depth: "awareness",
  understand: {
    what: "Splitting a system into small services deployed separately. It helps independent teams and scaling, and adds network failures and operational work.",
  },
  interview: [{ q: "Monolith or microservices for a new project?", weak: "Microservices.",
    strong: "A well-structured monolith first; split when a part needs its own scaling or team.",
    points: ["start simple"] }],
  cards: [["Main cost of microservices?", "Operational and network complexity."]],
  more: "Designing Data-Intensive Applications.",
});
