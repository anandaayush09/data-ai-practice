import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Regression and reading its output",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Linear regression predicts a number as a weighted sum of inputs. Logistic regression predicts a probability through log-odds.",
    why: "It is the baseline model everywhere and the usual way to adjust for other factors.",
    how: "A coefficient is the change in the outcome per unit of that input, holding the others fixed. In logistic regression, exp(coefficient) is an odds ratio. R² is the share of variation explained. Plot residuals to check the fit.",
    when: "Explaining relationships, baselines, and simple forecasts.",
    misleads: "A coefficient is not a causal effect unless the design supports it. Correlated inputs make individual coefficients unstable, and predicting far outside the data is guesswork.",
    code: r`import statistics as st
fit = st.linear_regression([1, 2, 3, 4], [3, 5, 7, 9])
print(fit.slope, fit.intercept)  # 2.0 1.0`,
  },
  practice: [
    { kind: "python", prompt: "Write `fit_line(xs, ys)` returning `(slope, intercept)` by least squares, without `statistics.linear_regression`.",
      starter: r`def fit_line(xs, ys):
    return 0, 0`,
      solution: r`def fit_line(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return slope, my - slope * mx`,
      tests: r`import statistics
for xs, ys in (([1, 2, 3, 4], [3, 5, 7, 9]), ([1, 2, 4, 7, 9], [2, 3, 3, 8, 8])):
    want = statistics.linear_regression(xs, ys)
    slope, intercept = fit_line(xs, ys)
    assert abs(slope - want.slope) < 1e-9 and abs(intercept - want.intercept) < 1e-9` },
    { kind: "choice", prompt: "Read this output for monthly spend. Which statements are justified?", code: r`             coef   std err   p>|t|
const       210.0      35.0   0.000
ads_seen      4.2       0.9   0.000
tenure_m      1.1       1.3   0.398
R-squared: 0.18`, options: ["Customers who saw one more ad spent about 4.2 more, holding tenure fixed", "Showing every customer one more ad is certain to raise their monthly spend by 4.2", "The data does not show a clear link between tenure and spend", "Most of the variation in spend is unexplained"], answer: [0, 2, 3], why: "Observational data: ads may be shown to people who already spend more." },
  ],
  interview: [{ q: "What does a coefficient mean in logistic regression?", weak: "How much the probability goes up.",
    strong: "It is the change in the log-odds for a one-unit increase, with other inputs fixed. Exponentiating gives an odds ratio. The change in probability is not constant: it depends on where on the curve you start.",
    points: ["log-odds", "odds ratio", "holding others fixed", "probability change varies"] }],
  apply: [["Banking", "Scorecards for loan default."], ["Healthcare", "Risk of readmission from age and history."], ["Real estate and logistics", "Estimated delivery time from distance and load."]],
  cards: [["What is a residual?", "Actual minus predicted."], ["What does R² of 0.18 mean?", "18% of the variation is explained by the model."]],
  more: "Practical Statistics for Data Scientists, chapters 4 and 5.",
});
