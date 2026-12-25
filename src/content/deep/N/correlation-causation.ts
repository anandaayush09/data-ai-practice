import { d, r } from '../../schema';
export default d({
  teach: "Two numbers moving together is an observation. Saying one moves the other is a claim that needs more.\n\n### Measuring association\n**Pearson** correlation runs from -1 to 1 and measures how close points are to a straight line. **Spearman** does the same on ranks, so it captures any steadily rising or falling relationship and resists outliers. A value of 0 does not mean unrelated: a U shape can give zero.\n\nThe slope and the correlation are different things. A tiny effect can be very consistent, and a large one very noisy.\n\n### Why two things move together\n- A causes B.\n- B causes A, the reverse of what you assumed.\n- A third factor causes both, such as temperature raising both ice cream sales and swimming accidents.\n- The way data was selected creates a link: among admitted students, two entry strengths can look opposed.\n- Chance, especially after comparing many pairs.\n- Both simply trend over time.\n\n### Getting closer to cause\nA **randomised experiment** is the strongest tool, because chance assignment breaks links with every other factor on average. When you cannot randomise: compare before and after against a similar group that did not change (difference-in-differences), match similar cases, control for measured confounders in a regression, or exploit a threshold rule that split nearly identical cases.\n\nEach of these rests on an assumption you cannot fully test. Say what it is.\n\n### Acting on it\nFor prediction a correlation can be enough. For intervention it is not: changing an indicator need not change the outcome.\n\n### Common mistakes\nCorrelating two trending series, controlling for a consequence of the treatment, and assuming that because a story is plausible it is established.",
  example: { kind: "python",
      code: r`import statistics as st
month = range(1, 9)
signups = [100, 110, 125, 130, 148, 155, 170, 180]
coffee = [31, 35, 38, 41, 45, 49, 52, 56]
print('levels ', round(st.correlation(signups, coffee), 3))
d1 = [b - a for a, b in zip(signups, signups[1:])]
d2 = [b - a for a, b in zip(coffee, coffee[1:])]
print('changes', round(st.correlation(d1, d2), 3))`,
      output: "levels  0.996\nchanges -0.047",
      steps: ["Sign-ups and office coffee orders both grow month after month.", "Their levels are almost perfectly correlated, only because both trend upward.", "Correlating the month-to-month changes removes the shared trend.", "The link then all but vanishes, so it gave no evidence that one drives the other."] },
  practice: [
    { kind: "choice", prompt: "Towns with more fire engines have more fire damage. The best explanation is:",
      options: ["Town size drives both", "Fire engines cause damage", "Damage causes engines to break", "The correlation must be zero"],
      answer: [0], why: "Larger towns have more engines and more property to burn." },
    { kind: "python", prompt: "Write `ranks(values)`: rank 1 for the smallest, with ties given the average of their positions. This is the first step of Spearman.",
      starter: r`def ranks(values):
    s = sorted(values)
    return [s.index(v) + 1 for v in values]`,
      solution: r`def ranks(values):
    s = sorted(values)
    return [s.index(v) + 1 + (s.count(v) - 1) / 2 for v in values]`,
      tests: r`assert ranks([30, 10, 20]) == [3, 1, 2]
assert ranks([5, 5, 1]) == [2.5, 2.5, 1]
assert ranks([7, 7, 7]) == [2, 2, 2]` },
    { kind: "choice", prompt: "Users who enable notifications retain better. A manager wants to force them on. What should you say?",
      options: ["Engaged users may both enable notifications and stay; randomly prompt some users and compare retention", "Force notifications on for everyone, because a link this strong is enough to show that they cause retention", "Correlation never tells us anything", "Remove users who disabled them from the data"],
      answer: [0], why: "Randomising the prompt separates the effect of notifications from who chooses them." },
  ],
  held: { kind: "python", prompt: "Write `diff_in_diff(before_t, after_t, before_c, after_c)`: the change in the treated group beyond the change in the comparison group.",
      starter: r`def diff_in_diff(before_t, after_t, before_c, after_c):
    return after_t - before_t`,
      solution: r`def diff_in_diff(before_t, after_t, before_c, after_c):
    return (after_t - before_t) - (after_c - before_c)`,
      tests: r`assert diff_in_diff(100, 130, 90, 105) == 15
assert diff_in_diff(10, 12, 10, 14) == -2` },
  interview: [
    { q: "Sales rose 15% after a redesign. Did the redesign cause it?",
      weak: "Yes, the timing matches.",
      strong: "Timing alone cannot say: season, a campaign or a price change may have moved sales. I check what else changed, compare with a market or group that did not get the redesign, and if it is still possible, hold back a random share.",
      points: ["other changes", "comparison group", "experiment"],
      followups: [["No group was held back. What now?", "Difference-in-differences against a similar product or region, after checking the two moved in parallel before."], ["What would make you doubt that?", "Different pre-trends, or something that hit only one of them at the same time."], ["How would you word the conclusion?", "As an estimate with its assumption stated, not as proof."]] },
    { q: "When is correlation enough to act on?",
      weak: "Never.",
      strong: "When I only need to predict, for example ranking who to call, provided the relationship stays stable. When I plan to change something to move an outcome, I need causal evidence.",
      points: ["prediction versus intervention", "stability"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 1, Correlation", "date": "24 December 2026"},
});
