import { c } from '../schema';
export default c({
  title: "CI pipeline",
  depth: "working",
  understand: {
    what: "Automatic steps on every change: install, check, test, build.",
    why: "Broken code is caught before it reaches others.",
    how: "Trigger on pull requests, cache dependencies, run fast checks first, require success before merging.",
    when: "Every shared repository.",
    misleads: "A green run means only that what you test passed. Flaky tests teach people to ignore red.",
  },
  practice: [
    { kind: "choice", prompt: "Which should block a merge?", options: ["A failing test on the pull request", "A warning in the logs of production", "A TODO comment"], answer: [0], why: "The gate must be a check of this change." },
  ],
  interview: [{ q: "Describe your CI pipeline.", weak: "We push and it deploys.",
    strong: "On a pull request: install from a lock file, lint and type check, unit then integration tests, build the image; merge is blocked on failure; deploy is a separate step with its own gate.",
    points: ["order of stages", "merge gate", "deploy separate"] }],
  apply: [["Banking", "Required checks and reviews."], ["E-commerce", "Fast feedback before a sale."], ["Developer tools", "Testing several Python versions."]],
  cards: [["CI against CD?", "Checking every change against delivering it."], ["What to do with a flaky test?", "Fix or quarantine it, do not rerun until green."]],
});
