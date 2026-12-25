import { d, r } from '../../schema';
export default d({
  teach: "Bayes' rule answers the question people actually ask: the alarm went off, so how likely is it real?\n\n### The rule\n`P(real given alarm) = P(alarm given real) * P(real) / P(alarm)`. The denominator counts every way an alarm can happen: true alarms from real cases plus false alarms from everything else.\n\nThree numbers drive the answer. The **base rate** is how common the thing is before any evidence. **Sensitivity**, also called recall, is the share of real cases the alarm catches. The **false positive rate** is the share of harmless cases it flags anyway.\n\n### Count people, not percentages\nTake 100,000 transactions with 0.1% fraud: 100 are fraud. Catching 95% finds 95. A 2% false positive rate flags about 1,998 honest ones. So only 95 of 2,093 alerts are fraud, under 5%. A detector that sounds excellent produces mostly false alarms because honest cases vastly outnumber fraud.\n\n### What improves it\nLowering the false positive rate usually helps far more than raising sensitivity when the event is rare. A second, different check applied to flagged cases raises precision, because the base rate among flagged cases is much higher than in the whole population.\n\n### Updating again\nYesterday's answer is today's prior. This chaining is only valid if the two pieces of evidence are independent given the truth. Repeating the same test on the same sample rarely is.\n\n### Where it appears\nFraud alerts, medical screening, spam filters, content moderation and anomaly detection. Precision and recall in classification are the same idea with different names.\n\n### Common mistakes\nQuoting sensitivity as the chance a flagged case is real, forgetting that the base rate differs between populations, and carrying precision measured on a balanced test set over to real traffic.",
  example: { kind: "python",
      code: r`people = 100_000
base, recall, fpr = 0.001, 0.95, 0.02
real = people * base
caught = real * recall
false_alarms = (people - real) * fpr
print('real cases   ', round(real))
print('caught       ', round(caught))
print('false alarms ', round(false_alarms))
print('precision    ', round(caught / (caught + false_alarms), 3))
print('at fpr 0.2%  ', round(caught / (caught + false_alarms / 10), 3))`,
      output: "real cases    100\ncaught        95\nfalse alarms  1998\nprecision     0.045\nat fpr 0.2%   0.322",
      steps: ["Out of 100,000 transactions only 100 are fraud.", "The detector finds 95 of them.", "It also flags 2% of the 99,900 honest ones, far more than the real cases.", "So under 5% of alerts are real. Cutting false positives tenfold raises that to about a third."] },
  practice: [
    { kind: "choice", prompt: "A test is 99% sensitive with a 1% false positive rate. 1 in 1,000 people has the disease. A person tests positive. The chance they have it is closest to:",
      options: ["99%", "50%", "9%", "1%"],
      answer: [2], why: "Of 100,000 people, 99 true positives and 999 false positives: 99 / 1098 is about 9%." },
    { kind: "python", prompt: "Write `after_two_tests(prior, sens, fpr)`: the probability of disease after two positive results from two independent tests with these rates.",
      starter: r`def after_two_tests(prior, sens, fpr):
    return sens * prior / (sens * prior + fpr * (1 - prior))`,
      solution: r`def after_two_tests(prior, sens, fpr):
    for _ in range(2):
        prior = sens * prior / (sens * prior + fpr * (1 - prior))
    return prior`,
      tests: r`assert abs(after_two_tests(0.001, 0.99, 0.01) - 0.9075) < 0.001
assert abs(after_two_tests(0.5, 0.8, 0.2) - 0.9411764705882353) < 1e-12` },
    { kind: "choice", prompt: "A team reports that 90% of fraud alerts are right, measured on a test set that was half fraud. Live traffic is 0.5% fraud. What should you say?",
      options: ["Live precision will be far lower; recompute it at the live base rate", "The 90% carries over to live traffic, because the model itself is unchanged", "Recall will fall to 45%", "Accuracy will show the true picture"],
      answer: [0], why: "Precision depends on the base rate. Recall and false positive rate can carry over; precision does not." },
  ],
  held: { kind: "python", prompt: "Write `alerts_per_real(base_rate, recall, fpr)`: how many alerts an analyst reviews for each real case found.",
      starter: r`def alerts_per_real(base_rate, recall, fpr):
    return 1 / recall`,
      solution: r`def alerts_per_real(base_rate, recall, fpr):
    hit = recall * base_rate
    return (hit + fpr * (1 - base_rate)) / hit`,
      tests: r`assert abs(alerts_per_real(0.01, 0.99, 0.05) - 6) < 1e-9
assert abs(alerts_per_real(0.5, 1.0, 0.0) - 1) < 1e-12` },
  interview: [
    { q: "Your classifier has 99% accuracy on a problem where 1% are positive. Is it good?",
      weak: "Yes, 99% is excellent.",
      strong: "Not necessarily: predicting everything negative also scores 99%. I look at precision and recall for the positive class, or the precision-recall curve, at the base rate it will really face, and weigh the two kinds of error.",
      points: ["baseline is 99%", "precision and recall", "error costs"],
      followups: [["Which matters more for cancer screening?", "Recall first, because a missed case is costly, with a follow-up test to control false alarms."], ["How do you choose the threshold?", "From the cost of a false alarm against a miss and how many cases people can review."], ["Would oversampling the positives fix the problem?", "It can help training, but I must evaluate at the real base rate and recalibrate the probabilities."]] },
    { q: "What is a prior, in plain words?",
      weak: "A guess.",
      strong: "What I would believe before seeing this piece of evidence, usually how common the thing is in the group this case comes from. Evidence moves me from there.",
      points: ["base rate", "updated by evidence"] },
  ],
  checked: {"source": "ML Resource book, Part I, Bayes' rule; Practical Statistics for Data Scientists (2nd ed.), chapter 5", "date": "24 December 2026"},
});
