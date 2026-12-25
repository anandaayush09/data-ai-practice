import { d, r } from '../../schema';
export default d({
  teach: "Regression describes how an outcome moves with one or more inputs, and predicts it for new cases.\n\n### Linear regression\n`y = b0 + b1*x1 + b2*x2 + error`. Least squares chooses the coefficients that minimise the sum of squared **residuals**, the gaps between actual and predicted values. A coefficient is the expected change in y for one more unit of that input, **holding the others fixed**.\n\n### Reading the output\n- **Coefficient**: size and direction, in the units of the data.\n- **Standard error and interval**: how precisely it is estimated.\n- **R squared**: the share of variation in y the model explains. A high value does not make it causal or correct, and it never falls when you add inputs.\n- **RMSE**: the typical size of a prediction error, in the units of y.\n\n### Check the residuals\nPlot them against the predictions. A curve means the relationship is not straight. A widening funnel means errors grow with size; try a log. Patterns over time mean the rows are not independent.\n\n### Traps\n**Multicollinearity**: inputs that move together make individual coefficients unstable, even flipping sign, while predictions stay fine. **Omitted variables**: something left out that drives both inputs and outcome biases the coefficient. **Extrapolation**: the line is unsupported outside the data you fitted.\n\n### Logistic regression\nFor a yes or no outcome it models the log-odds. `exp(coefficient)` is an **odds ratio**: how the odds multiply for one more unit. The change in probability depends on the starting point.\n\n### Common mistakes\nCalling a coefficient an effect, judging only by R squared, and including an input that is really a consequence of the outcome.",
  example: { kind: "python",
      code: r`import statistics as st
ad = [1, 2, 3, 4, 5, 6]
sales = [12, 15, 21, 24, 26, 33]
slope, intercept = st.linear_regression(ad, sales)
pred = [intercept + slope * x for x in ad]
resid = [y - p for y, p in zip(sales, pred)]
ss_res = sum(r * r for r in resid)
ss_tot = sum((y - st.mean(sales)) ** 2 for y in sales)
print('slope', round(slope, 2), 'intercept', round(intercept, 2))
print('residuals', [round(r, 1) for r in resid])
print('r squared', round(1 - ss_res / ss_tot, 3))`,
      output: "slope 4.03 intercept 7.73\nresiduals [0.2, -0.8, 1.2, 0.2, -1.9, 1.1]\nr squared 0.977",
      steps: ["The fitted line says each extra unit of advertising goes with about 4 more sales.", "Residuals are actual minus predicted and add to roughly zero.", "R squared compares the leftover error with the variation around the mean.", "A high value here does not show that advertising caused the sales; both could follow the season."] },
  practice: [
    { kind: "choice", prompt: "price coefficient = -3.2 in a model for units sold that also includes advertising. The best reading is:",
      options: ["At the same advertising spend, one unit higher price goes with 3.2 fewer units sold", "Raising the price by one unit causes sales to fall by 3.2%, whatever else happens", "Price explains 3.2% of sales", "Advertising has no effect"],
      answer: [0], why: "It is a change in units, holding the other input fixed, and an association unless the design supports cause." },
    { kind: "python", prompt: "Write `rmse(actual, predicted)`.",
      starter: r`def rmse(actual, predicted):
    return sum(a - p for a, p in zip(actual, predicted)) / len(actual)`,
      solution: r`def rmse(actual, predicted):
    return (sum((a - p) ** 2 for a, p in zip(actual, predicted)) / len(actual)) ** 0.5`,
      tests: r`assert rmse([1, 2, 3], [1, 2, 3]) == 0
assert rmse([0, 0], [3, -3]) == 3
assert abs(rmse([2, 4], [1, 2]) - 2.5 ** 0.5) < 1e-12` },
    { kind: "choice", prompt: "A model predicts whether a customer will cancel and includes \"received a retention call\" as an input. The coefficient says calls increase cancelling. What is going on?",
      options: ["Calls are made to customers already at risk, so the input is a response to the outcome, not a cause", "Retention calls cause customers to cancel, so the company should stop making them as soon as it can", "The model needs more rounds of training", "R squared is too low to read"],
      answer: [0], why: "Test the call with random assignment among at-risk customers to learn its effect." },
  ],
  held: { kind: "python", prompt: "Write `predict_logistic(intercept, coefs, x)`: the probability from a logistic model.",
      starter: r`def predict_logistic(intercept, coefs, x):
    return intercept + sum(c * v for c, v in zip(coefs, x))`,
      solution: r`import math
def predict_logistic(intercept, coefs, x):
    z = intercept + sum(c * v for c, v in zip(coefs, x))
    return 1 / (1 + math.exp(-z))`,
      tests: r`assert predict_logistic(0, [1], [0]) == 0.5
assert abs(predict_logistic(-1, [0.5, 2], [2, 0.5]) - 0.7310585786300049) < 1e-12
assert 0 < predict_logistic(-10, [1], [1]) < 0.001` },
  interview: [
    { q: "How do you explain R squared of 0.4 to a manager?",
      weak: "The model is 40% accurate.",
      strong: "About 40% of the differences between cases are accounted for by these inputs; the rest comes from things not in the model or from chance. Whether that is useful depends on the decision, so I also give the typical error in real units.",
      points: ["variation explained", "typical error", "fit for purpose"],
      followups: [["Can a good model have low R squared?", "Yes, individual behaviour is noisy, yet an average effect can be estimated precisely and be worth acting on."], ["Can a bad model have high R squared?", "Yes: two trending series, or a leaked input, give high values that mean nothing for new data."], ["How would you check?", "Evaluate on later or held-out data and plot residuals."]] },
    { q: "Two inputs are highly correlated. What happens and what do you do?",
      weak: "The model fails.",
      strong: "Their separate coefficients become unstable with wide intervals, though predictions may be fine. I drop or combine one, or use regularisation, and avoid interpreting them separately.",
      points: ["unstable coefficients", "predictions can survive"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 4, Regression and Prediction", "date": "24 December 2026"},
});
