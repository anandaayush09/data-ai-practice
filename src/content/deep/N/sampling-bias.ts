import { d, r } from '../../schema';
export default d({
  teach: "A sample is useful only if it can stand in for the group you want to talk about. More rows reduce random noise; they do nothing for bias.\n\n### Ask how a row got in\nBefore analysing, say who the **population** is, and how a member of it ends up in your data. Then ask who could never end up there. That second question finds most bias.\n\n### Common forms\n- **Selection bias**: inclusion depends on something related to the outcome.\n- **Survivorship bias**: you only see those that lasted, such as current customers or funds that still exist.\n- **Non-response bias**: those who answer a survey differ from those who do not.\n- **Time-window bias**: a festival week or an outage stands in for a normal month.\n- **Measurement bias**: the instrument or logging records some cases differently, for example one app version dropping events.\n\n### Sampling designs\nA **simple random sample** gives every unit the same chance. **Stratified** sampling draws within each group so small groups appear. **Cluster** sampling draws whole groups such as cities; it is cheaper but carries less information per row.\n\n### Repairing\nIf you know the true mix of groups and it differs from your sample, **weight** each group back to its real share. Weighting fixes only the differences you can measure. If the silent people in every group differ from those who replied, weights cannot help.\n\n### In machine learning\nTraining on approved loans says little about rejected applicants. Training data gathered through an old model's choices carries its blind spots. Random exploration or a holdout is how you find out.\n\n### Common mistakes\nBelieving a large sample is automatically representative, filtering out rows with missing values as if missingness were random, and generalising from power users.",
  example: { kind: "python",
      code: r`true_share = {'casual': 0.8, 'power': 0.2}
replies = {'casual': (60, 200), 'power': (240, 300)}
happy = sum(h for h, n in replies.values())
total = sum(n for h, n in replies.values())
print('raw satisfaction     ', round(happy / total, 2))
weighted = sum(true_share[g] * h / n for g, (h, n) in replies.items())
print('weighted by real mix ', round(weighted, 2))`,
      output: "raw satisfaction      0.6\nweighted by real mix  0.4",
      steps: ["Power users are 20% of customers but 300 of the 500 replies.", "The raw figure counts each reply equally, so it mostly reflects power users.", "Weighting uses each group rate with its true share of customers.", "The figure falls a lot. It is still biased if the casual users who replied differ from the silent ones."] },
  practice: [
    { kind: "choice", prompt: "You study why users churn by surveying users who are currently active. The main problem is:",
      options: ["Survivorship: those who left are not asked", "The sample is too small", "Surveys are not able to measure anything about churn", "Multiple testing"],
      answer: [0], why: "The people whose behaviour you want to explain are exactly the ones excluded." },
    { kind: "python", prompt: "Write `weighted_rate(sample, population)`. `sample` maps group to `(successes, n)`, `population` maps group to its count. Return `None` if a population group has no sample.",
      starter: r`def weighted_rate(sample, population):
    return sum(s for s, n in sample.values()) / sum(n for s, n in sample.values())`,
      solution: r`def weighted_rate(sample, population):
    total = sum(population.values())
    out = 0
    for group, size in population.items():
        s, n = sample.get(group, (0, 0))
        if not n:
            return None
        out += size / total * s / n
    return out`,
      tests: r`assert abs(weighted_rate({'a': (1, 2), 'b': (9, 10)}, {'a': 800, 'b': 200}) - 0.58) < 1e-12
assert weighted_rate({'a': (1, 2)}, {'a': 5, 'b': 5}) is None` },
    { kind: "choice", prompt: "A model to predict loan default is trained only on loans the bank approved. Which statement is right?",
      options: ["It tells little about applicants unlike those approved before, so test on a small random or relaxed-rule group", "It is fine as long as the training set is very large, because with enough approved loans the model learns every kind of applicant", "Removing the income column fixes it", "Cross-validation detects the problem"],
      answer: [0], why: "Cross-validation splits the same filtered data, so it cannot see what the old policy removed." },
  ],
  held: { kind: "python", prompt: "Write `quota(population, n)`: split a stratified sample of size `n` over groups in proportion to their size, giving every group at least one.",
      starter: r`def quota(population, n):
    return {g: n // len(population) for g in population}`,
      solution: r`def quota(population, n):
    total = sum(population.values())
    return {g: max(1, round(n * size / total)) for g, size in population.items()}`,
      tests: r`assert quota({'a': 700, 'b': 300}, 10) == {'a': 7, 'b': 3}
assert quota({'a': 999, 'b': 1}, 100) == {'a': 100, 'b': 1}` },
  interview: [
    { q: "Product ratings average 4.6 stars. Are customers happy?",
      weak: "Yes, 4.6 is high.",
      strong: "I cannot say from that alone. Raters choose to rate, often the delighted and the angry, and some flows ask only after a good experience. I would look at the rating rate, compare with returns and repeat purchase, and survey a random sample.",
      points: ["self-selection", "check against behaviour"],
      followups: [["How would you get a less biased measure?", "Ask a random sample of buyers at a fixed point after delivery and follow up non-responders."], ["Response is still only 10%. Then what?", "Compare responders with non-responders on known traits, weight where they differ, and state the remaining uncertainty."], ["What if unhappy users left before rating?", "Include cancellations and refunds; ratings alone miss them."]] },
    { q: "Why does more data not fix bias?",
      weak: "It does fix it eventually.",
      strong: "Bias is a systematic difference between who is in the data and who I care about. Collecting more in the same way gives a more precise estimate of the wrong quantity.",
      points: ["systematic", "precision is not accuracy"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 2, Random Sampling and Sample Bias; Selection Bias", "date": "24 December 2026"},
});
