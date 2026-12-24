import { c } from '../schema';
export default c({
  title: "Load balancing",
  depth: "conceptual",
  understand: {
    what: "Spreading requests across several copies of a service.",
    why: "Capacity and survival of a failed instance.",
    how: "Round robin or least connections, with health checks; keep services stateless.",
    when: "More than one instance.",
    misleads: "Sticky sessions and in-memory state make instances unequal and failures visible.",
  },
  interview: [{ q: "What must be true to scale horizontally?", weak: "A bigger server.",
    strong: "Instances are stateless, with state in shared stores, and a balancer routes only to healthy ones.",
    points: ["stateless", "health checks"] }],
  cards: [["Why statelessness?", "Any instance can serve any request."], ["Which strategy suits long requests?", "Least connections."]],
  more: "Designing Data-Intensive Applications.",
});
