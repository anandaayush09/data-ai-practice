import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Bayes' rule and base rates",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Bayes' rule updates a prior belief with evidence: P(cause given signal) = P(signal given cause) × P(cause) / P(signal).",
    why: "It explains why a very accurate detector can still be mostly wrong when the thing is rare.",
    how: "Count in natural numbers. Of 10,000 people with 1% prevalence, 100 are positive. A test catching 99% finds 99; a 5% false positive rate flags 495 healthy people. So a positive is real about 1 time in 6.",
    when: "Fraud alerts, medical screening, spam and any rare-event classifier.",
    misleads: "Quoting 99% sensitivity as if it were the chance that a flagged case is real ignores the base rate.",
    code: r`prior, sens, fpr = 0.01, 0.99, 0.05
hit = sens * prior
print(hit / (hit + fpr * (1 - prior)))  # 0.1667`,
  },
  practice: [{ kind: "python", prompt: "Write `precision(base_rate, recall, false_positive_rate)`: the share of flagged cases that are truly positive.",
    starter: r`def precision(base_rate, recall, false_positive_rate):
    return recall`,
    solution: r`def precision(base_rate, recall, false_positive_rate):
    true_hits = recall * base_rate
    false_hits = false_positive_rate * (1 - base_rate)
    return true_hits / (true_hits + false_hits)`,
    tests: r`assert abs(precision(0.01, 0.99, 0.05) - 1/6) < 1e-12
assert abs(precision(0.5, 0.8, 0.2) - 0.8) < 1e-12
assert precision(0.001, 0.9, 0.01) < 0.09` }],
  interview: [{ q: "A fraud model catches 95% of fraud with a 2% false positive rate. Fraud is 0.1% of transactions. Is it good?", weak: "Yes, 95% is very accurate.",
    strong: "Per million there are 1,000 frauds and it catches 950, but it also flags about 19,980 honest transactions, so only about 4.5% of alerts are fraud. Whether that is acceptable depends on the cost of review and of blocking a good customer against the loss prevented.",
    points: ["work in counts", "precision is low", "cost of each error", "decide threshold by cost"] }],
  apply: [["Banking and fraud", "How many alerts an analyst must review per real case."], ["Healthcare", "Why a positive screening result needs a second test."], ["Cybersecurity", "Alert fatigue from rare true intrusions."]],
  cards: [["What is the base rate?", "How common the thing is before any evidence."], ["Why can an accurate test give mostly false positives?", "When the condition is rare, false alarms outnumber true hits."]],
  more: "Practical Statistics for Data Scientists, chapter 5 on precision and rare classes.",
});
