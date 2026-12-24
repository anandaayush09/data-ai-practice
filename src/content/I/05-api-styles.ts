import { c } from '../schema';
export default c({
  title: "API styles",
  depth: "conceptual",
  understand: {
    what: "REST, gRPC, GraphQL, webhooks and streaming.",
    why: "Each fits a different caller and pattern.",
    how: "REST for public simplicity, gRPC for fast internal calls, GraphQL for flexible reads, webhooks to notify, streaming for live data.",
    when: "Designing service boundaries.",
    misleads: "Choosing for fashion adds tooling without benefit.",
  },
  interview: [{ q: "Polling or webhooks?", weak: "Polling is always fine.",
    strong: "Webhooks push when something happens and save requests, but need a public endpoint, signature checks and retries; polling is simpler and works behind firewalls.",
    points: ["push against pull", "verification and retries"] }],
  cards: [["What is a webhook?", "The server calls you on an event."], ["gRPC uses what format?", "Protocol Buffers."]],
  more: "Designing Data-Intensive Applications.",
});
