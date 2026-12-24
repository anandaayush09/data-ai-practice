import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Correlation and causation",
  depth: "working",
  understand: {
    what: "Correlation measures how two things move together. Causation means changing one changes the other.",
    why: "Business decisions need causes; data usually offers only associations.",
    how: "Pearson measures straight-line association from −1 to 1; Spearman uses ranks. A link can come from cause, reverse cause, a common cause, selection or chance. Experiments separate these.",
    when: "Correlation to explore and to predict; experiments or causal methods before intervening.",
    misleads: "A correlation of zero does not mean unrelated: y = x² around zero is perfectly dependent.",
    code: r`import statistics as st
x = [-2, -1, 0, 1, 2]
print(st.correlation(x, [v * v for v in x]))  # 0.0`,
  },
  practice: [
    { kind: "python", prompt: "Write `pearson(xs, ys)` without `statistics.correlation`.",
      starter: r`def pearson(xs, ys):
    return 1.0`,
      solution: r`def pearson(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    top = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    return top / (sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys)) ** 0.5`,
      tests: r`import statistics
for xs, ys in (([1, 2, 3, 4], [2, 4, 5, 9]), ([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4]), ([1, 2, 3], [3, 2, 1])):
    assert abs(pearson(xs, ys) - statistics.correlation(xs, ys)) < 1e-9` },
    { kind: "choice", prompt: "Users who contact support churn more. Which explanations should you consider before reducing support contact?", options: ["Problems cause both the contact and the churn", "Users already leaving contact support to cancel", "Support itself drives some users away", "Hiding the contact button will therefore reduce churn"], answer: [0, 1, 2], why: "The first three are testable causes. The last one assumes the conclusion." },
  ],
  interview: [{ q: "Two metrics are strongly correlated. How do you test whether one causes the other?", weak: "A high correlation is enough.",
    strong: "The best test is to change one at random and watch the other. Without that, I list common causes and reverse causation, control for confounders, look for a natural experiment or a before-and-after with a comparison group, and state the assumption my estimate relies on.",
    points: ["randomised experiment", "confounders and reverse cause", "quasi-experiment", "state assumptions"] }],
  apply: [["E-commerce", "Do reviews raise sales, or do sales bring reviews?"], ["HR", "Does training raise performance, or do strong people attend?"], ["Healthcare", "Patients on a drug may be sicker to begin with."]],
  cards: [["Range of Pearson correlation?", "−1 to 1."], ["Name three non-causal explanations for a correlation.", "Common cause, reverse cause, chance or selection."]],
  more: "Practical Statistics for Data Scientists, chapter 1; The Book of Why.",
});
