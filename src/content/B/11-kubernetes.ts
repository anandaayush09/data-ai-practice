import { c } from '../schema';
export default c({
  title: "Kubernetes basics",
  depth: "awareness",
  understand: {
    what: "A system that runs containers across machines: pods, deployments that keep a number of copies, services that give a stable address.",
    misleads: "It adds real operational work; one small service rarely needs it.",
  },
  interview: [{ q: "What does Kubernetes do for you?", weak: "It builds Docker images.",
    strong: "It schedules containers, restarts failed ones, scales replicas and rolls out new versions gradually. I would use a simpler hosted service until those needs are real.",
    points: ["schedule, restart, scale, roll out", "when not to"] }],
  cards: [["Smallest deployable unit?", "A pod."], ["What gives pods a stable address?", "A service."]],
  more: "Kubernetes documentation: Concepts.",
});
