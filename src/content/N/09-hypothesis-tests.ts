import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Hypothesis tests and p-values",
  depth: "working",
  understand: {
    what: "A test asks how surprising the data would be if there were no effect. The p-value is the probability of a result at least this extreme under that assumption.",
    why: "It is the standard way experiments are judged, and a standard interview topic.",
    how: "State the null hypothesis, the metric and the threshold before looking. Two proportions: z-test or chi-square. Two means: t-test. Skewed or small: Mann-Whitney or a permutation test.",
    when: "Comparing groups from a randomised or well-designed study.",
    misleads: "A p-value is not the chance the null is true, nor the size of the effect. With huge samples, trivial differences become significant.",
    code: r`from scipy.stats import ttest_ind
a = [12, 15, 14, 10, 13]
b = [16, 18, 15, 17, 19]
print(ttest_ind(a, b, equal_var=False).pvalue)`,
  },
  practice: [
    { kind: "python", packages: ["scipy"], prompt: "Write `two_proportion_p(x1, n1, x2, n2)`: the two-sided p-value of the pooled z-test. `math.erfc(abs(z) / 2**0.5)` turns z into that p-value.",
      starter: r`import math

def two_proportion_p(x1, n1, x2, n2):
    return abs(x1 / n1 - x2 / n2)`,
      solution: r`import math

def two_proportion_p(x1, n1, x2, n2):
    p = (x1 + x2) / (n1 + n2)
    se = (p * (1 - p) * (1 / n1 + 1 / n2)) ** 0.5
    z = (x2 / n2 - x1 / n1) / se
    return math.erfc(abs(z) / 2 ** 0.5)`,
      tests: r`from scipy import stats
p = two_proportion_p(100, 1000, 130, 1000)
pool = 230 / 2000
z = 0.03 / (pool * (1 - pool) * 0.002) ** 0.5
assert abs(p - 2 * stats.norm.sf(z)) < 1e-9
assert abs(p - 0.0355) < 0.001
assert two_proportion_p(50, 500, 50, 500) == 1` },
    { kind: "choice", prompt: "p = 0.03 for a new page. Which statements are correct?", options: ["If there were no real difference, data this extreme would be fairly unusual", "There is only a 3% probability that the old page is just as good as the new one", "The improvement is large", "The size of the effect and its interval are still needed to decide"], answer: [0, 3], why: "A p-value speaks about the data under the null, not about the hypothesis or the size." },
  ],
  interview: [{ q: "Explain a p-value to a product manager.", weak: "It is the probability that the result is wrong.",
    strong: "Suppose the change did nothing. The p-value is how often random chance alone would produce a gap at least as big as the one we saw. A small value makes chance an unconvincing explanation. It does not tell us the gain is big enough to matter, so I also give the estimated lift and its range.",
    points: ["assume no effect", "how often chance gives this", "not probability of being right", "report effect size"] }],
  apply: [["E-commerce", "Did the new recommendation block raise orders?"], ["Customer support", "Did the new script shorten calls?"], ["Manufacturing", "Do two machines produce different defect rates?"]],
  cards: [["What are Type I and Type II errors?", "A false alarm, and a missed real effect."], ["Does p > 0.05 prove no effect?", "No."]],
  more: "Practical Statistics for Data Scientists, chapter 3.",
});
