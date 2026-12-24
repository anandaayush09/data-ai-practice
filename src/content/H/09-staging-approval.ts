import { c } from '../schema';
export default c({
  title: "Staging and approval",
  depth: "conceptual",
  understand: {
    what: "A production-like environment to verify a release, then a deliberate go-ahead.",
    why: "Some failures only appear with real configuration.",
    how: "Deploy the same artifact to staging, run smoke tests, require approval, promote that artifact, watch it.",
    when: "Changes where mistakes are costly.",
    misleads: "Rebuilding for production means testing one thing and shipping another.",
  },
  interview: [{ q: "How does a change reach production safely?", weak: "Developers deploy from their laptops.",
    strong: "The CI-built artifact goes to staging, is smoke tested, approved, promoted unchanged, rolled out gradually and monitored with a rollback ready.",
    points: ["same artifact", "approval", "gradual and reversible"] }],
  cards: [["What must be the same in staging and production?", "The artifact, and configuration shape."], ["What is a canary release?", "A small share of traffic gets the new version first."]],
});
