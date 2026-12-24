import { c, r } from '../schema';
export default c({
  title: "Sample ratio mismatch",
  depth: "working",
  level: { da: 3 },
  understand: {
    what: "The observed split between groups differs from the planned split by more than chance allows.",
    why: "It signals broken assignment or logging, so the groups are no longer comparable.",
    how: "Run a chi-square goodness-of-fit test on the counts. Use a strict threshold such as p below 0.001. If it fails, find the cause before reading any metric.",
    when: "First thing in every experiment analysis.",
    alternatives: "None: it is a check, not a method.",
    misleads: "A 50.6 to 49.4 split looks harmless but is impossible by chance with a million users. The missing users are often exactly those who behaved differently.",
    code: r`scipy.stats.chisquare([n_a, n_b], f_exp=[total / 2, total / 2])`,
  },
  practice: [
    { kind: "python", packages: ["scipy"], prompt: "Write `srm(a, b, share_a=0.5)` returning `True` when the split is mismatched at p < 0.001.",
      starter: r`def srm(a, b, share_a=0.5):
    return abs(a - b) > 100`,
      solution: r`from scipy.stats import chisquare
def srm(a, b, share_a=0.5):
    t = a + b
    return bool(chisquare([a, b], f_exp=[t * share_a, t * (1 - share_a)]).pvalue < 0.001)`,
      tests: r`assert srm(5000, 5100) is False
assert srm(506000, 494000) is True
assert srm(9000, 1000, share_a=0.9) is False
assert srm(600, 400) is True` },
  ],
  interview: [{ q: "Your 50/50 test has 10,000 in control and 9,400 in treatment. What now?", weak: "That is close enough.",
    strong: "Test it: that gap is far beyond chance. I stop reading results and look for the cause, such as crashes or redirects in one variant, bot filtering or late logging, fix it and rerun.",
    points: ["chi-square check", "do not interpret", "find the cause"] }],
  apply: [["E-commerce", "A variant that loads slowly and loses users."], ["Developer tools", "Logging that fails on one version."], ["Voice agents", "Calls dropping before assignment is recorded."]],
  cards: [["Which test checks for SRM?", "Chi-square goodness of fit."], ["What do you do on SRM?", "Fix the cause before reading metrics."]],
  more: "Related: chi-square tests.",
});
