import { c, r } from '../schema';
export default c({
  title: "Forecasting baselines",
  depth: "working",
  types: ["forecast"],
  understand: {
    what: "Simple forecasts to beat: last value, same value one season ago, moving average.",
    why: "Many complex models do no better, and you only know by comparing.",
    how: "Compute MAE and a scaled error such as MASE (error divided by the naive method's error). Then try exponential smoothing, ARIMA or boosting.",
    when: "Every forecasting task, first.",
    alternatives: "ETS, ARIMA, Prophet, gradient boosting on lags.",
    misleads: "MAPE explodes near zero and punishes over-forecasts more than under-forecasts.",
    code: r`seasonal_naive[t] = y[t - 7]`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `seasonal_naive(y, season, horizon)` repeating the last full season, and `mae(a, f)`.",
      starter: r`import numpy as np
def seasonal_naive(y, season, horizon):
    return np.repeat(y[-1], horizon)
def mae(a, f):
    return 0`,
      solution: r`import numpy as np
def seasonal_naive(y, season, horizon):
    return np.array([y[len(y) - season + (i % season)] for i in range(horizon)])
def mae(a, f):
    return float(np.mean(np.abs(np.asarray(a) - np.asarray(f))))`,
      tests: r`import numpy as np
y = np.array([1, 2, 3, 4, 5, 6])
assert seasonal_naive(y, 3, 5).tolist() == [4, 5, 6, 4, 5]
assert mae([1, 2], [2, 4]) == 1.5` },
  ],
  interview: [{ q: "How do you know your forecast model is good?", weak: "The error is small.",
    strong: "Small compared with what: I compare with seasonal naive over several backtest periods, in units the business understands, and check bias and the peaks that matter.",
    points: ["beat a baseline", "several periods", "bias and key periods"] }],
  apply: [["E-commerce", "Daily demand."], ["Healthcare", "Patient arrivals."], ["Travel", "Weekly bookings."]],
  cards: [["What is seasonal naive?", "The value one season earlier."], ["Why is MAPE risky?", "It breaks near zero and is asymmetric."]],
  more: "Practical Time Series: forecasting; Forecasting: Principles and Practice (free online).",
});
