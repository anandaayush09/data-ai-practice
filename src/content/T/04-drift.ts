import { c, r } from '../schema';
export default c({
  title: "Drift",
  depth: "working",
  understand: {
    what: "Change over time in the inputs, the outcome rate or the relationship between them.",
    why: "A model that was right last year can be quietly wrong now.",
    how: "Compare recent data with a reference using simple statistics or PSI, watch outcomes when they arrive, and investigate before retraining.",
    when: "Every model in production.",
    misleads: "Input drift does not prove performance fell, and performance can fall without input drift. A pipeline bug often looks like drift.",
  },
  practice: [
    { kind: "python", prompt: "Write `psi(expected, actual)` for two lists of bucket shares.", 
      starter: r`def psi(expected, actual):
    return sum(a - e for e, a in zip(expected, actual))`,
      solution: r`from math import log
def psi(expected, actual):
    return sum((a - e) * log(a / e) for e, a in zip(expected, actual))`,
      tests: r`assert psi([0.5, 0.5], [0.5, 0.5]) == 0
assert 0.19 < psi([0.5, 0.5], [0.72, 0.28]) < 0.22` },
  ],
  interview: [{ q: "Your model alerts for drift. What do you do?", weak: "Retrain immediately.",
    strong: "First check the pipeline and definitions, then which features moved and why, then whether outcomes or proxy metrics degraded. Retrain only if it helps on recent data.",
    points: ["rule out bugs", "measure impact", "retrain with evidence"] }],
  apply: [["Banking", "Applicant mix changes after a policy change."], ["Logistics", "Delivery times shift in monsoon."], ["Cybersecurity", "Attack patterns change."]],
  cards: [["Data drift against concept drift?", "Inputs change against the input-outcome relationship changes."], ["A common PSI rule of thumb?", "Above about 0.25 is a large shift."]],
});
