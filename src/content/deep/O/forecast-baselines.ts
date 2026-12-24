import { d, r } from '../../schema';
export default d({
  teach: "Before any forecasting model, write down the simple forecasts it must beat.\n\n### The baselines\n- **Naive**: tomorrow equals today.\n- **Seasonal naive**: next Monday equals last Monday.\n- **Mean** of recent history.\n- **Drift**: the last value plus the average step.\n\nThey cost minutes and are often hard to beat for short horizons.\n\n### Look at the series first\nTrend, seasons of several lengths, holidays, step changes, outliers and missing dates. Fill gaps in the calendar deliberately: a missing day is not always zero.\n\n### Error measures\n- **MAE**: average size of the miss, in the units of the series.\n- **RMSE**: punishes large misses.\n- **MAPE**: a percentage, but explodes near zero and is unfair to over-forecasts. **WAPE**, total error over total actual, is safer for sales.\n- **Bias**: the average signed error, showing steady over or under.\n- **MASE**: your error divided by the naive forecast's; below 1 beats it.\n\n### Uncertainty\nGive a range as well as a number. Stock and staffing decisions depend on the high end, so forecast quantiles when the costs of the two sides differ.\n\n### Judge by the decision\nThe horizon and level must match how it is used: daily per store for staffing, monthly total for finance.\n\nPlot the forecasts over the actual values as well as scoring them. A method can have a reasonable average error while lagging every turn by one step, which a picture shows at once and a single number hides. Keep the baseline running after release, so you notice if the model stops beating it.\n\n### Common mistakes\n- Reporting accuracy without a baseline.\n- Scoring on data the model was fitted on.\n- Using MAPE on intermittent demand.",
  example: { kind: "python",
      code: r`sales = [10, 14, 30, 12, 15, 33, 11]
actual = [16, 32]
season = 3
naive = [sales[-1]] * 2
seasonal = [sales[-season + i] for i in range(2)]
def mae(f):
    return sum(abs(a - b) for a, b in zip(actual, f)) / len(actual)
print('naive', naive, mae(naive))
print('seasonal', seasonal, mae(seasonal))
print('MASE of seasonal against naive', round(mae(seasonal) / mae(naive), 2))`,
      output: "naive [11, 11] 13.0\nseasonal [15, 33] 1.0\nMASE of seasonal against naive 0.08",
      steps: ["The series repeats every three steps.", "The naive forecast repeats the last value.", "The seasonal one repeats the value from one season earlier and is much closer.", "A ratio below 1 says it beats the naive forecast."] },
  practice: [
    { kind: "choice", prompt: "Actual sales include many zero days. Which measure is the safest choice?",
      options: ["WAPE, total absolute error over total actual sales", "MAPE, the mean of each day’s percentage error", "R squared, computed on the training period only", "The percentage error on the single largest day"],
      answer: [0], why: "Per-day percentages divide by zero." },
    { kind: "python", prompt: "Write `wape(actual, forecast)`.",
      starter: r`def wape(actual, forecast):
    return 0`,
      solution: r`def wape(actual, forecast):
    return sum(abs(a - f) for a, f in zip(actual, forecast)) / sum(actual)`,
      tests: r`assert wape([0, 10, 10], [1, 8, 13]) == 0.3
assert wape([5], [5]) == 0` },
    { kind: "python", prompt: "This “bias” uses absolute errors, so it can never show under-forecasting. Fix it: mean of forecast minus actual.", bug: true,
      starter: r`def bias(actual, forecast):
    return sum(abs(f - a) for a, f in zip(actual, forecast)) / len(actual)`,
      solution: r`def bias(actual, forecast):
    return sum(f - a for a, f in zip(actual, forecast)) / len(actual)`,
      tests: r`assert bias([10, 10], [8, 8]) == -2
assert bias([5, 5], [7, 3]) == 0` },
  ],
  held: { kind: "python", prompt: "Write `drift_forecast(y, horizon)`: the last value plus the average change per step, for each step ahead.",
      starter: r`def drift_forecast(y, horizon):
    return [y[-1]] * horizon`,
      solution: r`def drift_forecast(y, horizon):
    step = (y[-1] - y[0]) / (len(y) - 1)
    return [y[-1] + step * h for h in range(1, horizon + 1)]`,
      tests: r`assert drift_forecast([2, 4, 9, 8], 2) == [10, 12]
assert drift_forecast([5, 5], 1) == [5]` },
  interview: [
    { q: "How would you forecast daily demand for a new project?",
      weak: "Use an LSTM.",
      strong: "Agree the horizon, level and cost of over versus under, clean the calendar, set naive and seasonal baselines, then try exponential smoothing or boosted trees with lags, backtest over several origins and give ranges.",
      points: ["baselines", "backtest", "cost of errors", "ranges"],
      followups: [["A product is new with no history.", "Borrow from similar products and update quickly as data arrives."], ["Promotions drive spikes.", "Include planned promotions as inputs known in advance."], ["The model barely beats seasonal naive.", "Keep the simple one unless the gain is worth the upkeep."]] },
    { q: "Why is MAPE risky?",
      weak: "It is not.",
      strong: "It is undefined at zero, very large for small actuals and penalises over-forecasts more than under-forecasts.",
      points: ["zeros", "asymmetry"] },
  ],
  checked: {"source": "Forecasting: Principles and Practice (Hyndman and Athanasopoulos): simple methods and forecast accuracy", "url": "https://otexts.com/fpp3/accuracy.html", "date": "24 December 2026"},
});
