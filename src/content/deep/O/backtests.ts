import { d, r } from '../../schema';
export default d({
  teach: "A backtest replays history: train on what was known then, forecast, compare with what happened, move forward and repeat.\n\n### Rolling origin\nPick several **origins**. For each, fit on data up to it and forecast the horizon that follows. Average the errors, and look at them one by one.\n\n### Expanding or sliding window\nAn **expanding** window uses all the past. A **sliding** window keeps a fixed length, better when old data no longer resembles today.\n\n### Copy reality\n- Use the same horizon as in use.\n- Leave a **gap** if data arrives late.\n- Only use inputs that would have been known, including forecasts of weather or price rather than their actual values.\n- Refit as often as you will in production.\n\n### Why several origins\nOne period may be unusually easy or hard. Include festivals, peaks and a shock if you have one, and report how the error varies.\n\n### Read the errors\nBy horizon, by segment and over time. A model that is good on average and poor in the peak week may be useless.\n\n### Choosing settings\nTune on earlier origins and keep the latest ones untouched for the final report.\n\nStore every backtest forecast with its origin, step ahead and actual value in one table. Any later question, such as how the model does on Mondays or in the festival month, becomes a simple query.\n\n### Common mistakes\n- Random cross-validation, which trains on the future.\n- Features computed over the whole series, such as a global mean.\n- Using actual values of inputs that were unknown at the time.\n- Judging from one origin.",
  example: { kind: "python",
      code: r`y = [10, 12, 11, 15, 14, 18, 17, 21]
horizon = 2
for origin in (4, 5, 6):
    train, test = y[:origin], y[origin:origin + horizon]
    step = (train[-1] - train[0]) / (len(train) - 1)
    drift = [train[-1] + step * h for h in (1, 2)]
    flat = [train[-1]] * 2
    err = lambda f: sum(abs(a - b) for a, b in zip(test, f)) / horizon
    print(f'origin {origin}: drift {err(drift):.2f}  naive {err(flat):.2f}')`,
      output: "origin 4: drift 1.50  naive 2.00\norigin 5: drift 2.00  naive 3.50\norigin 6: drift 1.40  naive 2.00",
      steps: ["Each origin uses only the data before it.", "Both methods forecast the next two values.", "The errors differ from origin to origin.", "The comparison rests on several periods, not one."] },
  practice: [
    { kind: "choice", prompt: "You forecast sales 7 days ahead and data arrives 2 days late. What should the backtest do?",
      options: ["Forecast from data ending 2 days before each origin", "Use data right up to each origin, to be fair to the model", "Forecast 5 days ahead instead, to allow for the delay", "Skip the two days that follow each of the origins"],
      answer: [0], why: "Production will not have those days." },
    { kind: "python", prompt: "Write `windows(n, train_size, horizon, step)`: sliding windows as `(train_start, train_end, test_end)` with half-open ends, while the test fits.",
      starter: r`def windows(n, train_size, horizon, step):
    return []`,
      solution: r`def windows(n, train_size, horizon, step):
    out = []
    start = 0
    while start + train_size + horizon <= n:
        out.append((start, start + train_size, start + train_size + horizon))
        start += step
    return out`,
      tests: r`assert windows(10, 5, 2, 2) == [(0, 5, 7), (2, 7, 9)]
assert windows(5, 5, 1, 1) == []` },
    { kind: "python", prompt: "This scales the series by the mean of the whole history before splitting. Scale using only the training part.", bug: true,
      starter: r`def scaled(y, origin):
    m = sum(y) / len(y)
    return [v / m for v in y[:origin]], [v / m for v in y[origin:]]`,
      solution: r`def scaled(y, origin):
    train = y[:origin]
    m = sum(train) / len(train)
    return [v / m for v in train], [v / m for v in y[origin:]]`,
      tests: r`assert scaled([2, 4, 30], 2) == ([2 / 3, 4 / 3], [10])` },
  ],
  held: { kind: "python", prompt: "Write `by_horizon(errors)`: given a list of per-origin error lists, return the mean absolute error at each step ahead.",
      starter: r`def by_horizon(errors):
    return []`,
      solution: r`def by_horizon(errors):
    return [sum(abs(v) for v in step) / len(step) for step in zip(*errors)]`,
      tests: r`assert by_horizon([[1, -4], [-3, 2]]) == [2, 3]` },
  interview: [
    { q: "Walk me through how you would validate a forecasting model.",
      weak: "Split the data 80/20 at random.",
      strong: "Rolling origins over at least a full season, same horizon and data delay as production, baselines on the same origins, errors by horizon and period, and a final untouched span.",
      points: ["rolling origin", "realistic inputs", "baselines", "untouched final"],
      followups: [["Expanding or sliding?", "Compare both; sliding wins when behaviour has changed."], ["An exogenous input is temperature.", "Use the temperature forecast available at the time, not the measured one."], ["One week dominates the error.", "Report it separately and check what was known before it."]] },
    { q: "How often should the model be refitted?",
      weak: "Never.",
      strong: "As often as the backtest shows helps and operations can support; monitor error to trigger extra refits.",
      points: ["backtest decides", "monitor"] },
  ],
  checked: {"source": "Forecasting: Principles and Practice (Hyndman and Athanasopoulos): time series cross-validation", "url": "https://otexts.com/fpp3/tscv.html", "date": "24 December 2026"},
});
