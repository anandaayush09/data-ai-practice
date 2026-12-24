import { c, r } from '../schema';
export default c({
  title: "AUC",
  depth: "working",
  level: { da: 0 },
  understand: { what: "The chance that a random positive scores above a random negative.", why: "The most asked metric definition.", how: "Compare all pairs, counting ties as half, or use ranks.", when: "Interviews and checking a library.", misleads: "It ignores calibration and class rarity." },
  practice: [{ kind: "python", prompt: "Write `auc(y, scores)`.", 
    starter: r`def auc(y, scores):
    return 0.5`,
    solution: r`def auc(y, scores):
    pos = [s for s, t in zip(scores, y) if t == 1]
    neg = [s for s, t in zip(scores, y) if t == 0]
    wins = sum((p > n) + 0.5 * (p == n) for p in pos for n in neg)
    return wins / (len(pos) * len(neg))`,
    tests: r`assert auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]) == 0.75
assert auc([0, 1], [0.5, 0.5]) == 0.5
assert auc([0, 1], [0.2, 0.9]) == 1.0` }],
  interview: [{ q: "What does an AUC of 0.8 mean?", weak: "80 percent accuracy.", strong: "A random positive is ranked above a random negative 80 percent of the time. It says nothing about a chosen threshold or whether probabilities are calibrated.", points: ["ranking interpretation", "not accuracy"] }],
  apply: [["Banking", "Ranking applicants by risk."], ["Healthcare", "Screening scores."], ["Customer support", "Escalation ranking."]],
  cards: [["AUC of random scores?", "0.5."], ["Relation to Gini?", "Gini = 2 AUC - 1."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
