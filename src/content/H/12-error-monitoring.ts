import { c } from '../schema';
export default c({
  title: "Error monitoring",
  depth: "conceptual",
  understand: {
    what: "Collecting exceptions from running software, grouped with context and alerts.",
    why: "Users rarely report errors; you should know first.",
    how: "Capture unhandled errors with release and request id, scrub personal data, alert on new or rising issues.",
    when: "Any live service.",
    misleads: "Too many alerts get ignored; swallowed exceptions never appear.",
  },
  interview: [{ q: "How do you learn that production is failing?", weak: "Users tell us.",
    strong: "Error tracking and metrics with alerts on error rate and latency, tied to releases, with an owner for each alert.",
    points: ["errors and metrics", "actionable alerts"] }],
  cards: [["What should an error event include?", "Release, request id and stack trace."], ["What is alert fatigue?", "Too many alerts until none are read."]],
  more: "Sentry guide in Tool guides.",
});
