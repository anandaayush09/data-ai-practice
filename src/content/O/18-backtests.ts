import { c, r } from '../schema';
export default c({
  title: "Rolling-origin backtests",
  depth: "working",
  types: ["forecast"],
  understand: {
    what: "Repeatedly training on data up to a date and forecasting the next stretch, moving the date forward.",
    why: "One test period can be lucky or unusual.",
    how: "Choose horizon and step matching real use, refit each time, include the reporting delay, and summarise errors by horizon.",
    when: "Comparing forecasting models.",
    alternatives: "A single holdout, only when history is very short.",
    misleads: "Using actual future values of inputs such as weather or promotions makes the backtest optimistic.",
    code: r`for cut in range(start, len(y) - h + 1, step):
    train, test = y[:cut], y[cut:cut + h]`,
  },
  practice: [
    { kind: "python", prompt: "Write `origins(n, start, horizon, step)` returning the list of `(train_end, test_end)` pairs that fit inside `n` points.",
      starter: r`def origins(n, start, horizon, step):
    return [(start, n)]`,
      solution: r`def origins(n, start, horizon, step):
    return [(c, c + horizon) for c in range(start, n - horizon + 1, step)]`,
      tests: r`assert origins(10, 4, 2, 2) == [(4, 6), (6, 8), (8, 10)]
assert origins(10, 8, 3, 1) == []` },
  ],
  interview: [{ q: "Why not use ordinary cross-validation on a time series?", weak: "It is slower.",
    strong: "Random folds train on the future and test on the past, which the live model never can. Rolling-origin keeps time order and shows how error varies across periods and horizons.",
    points: ["no future in training", "multiple periods", "by horizon"] }],
  apply: [["Manufacturing", "Monthly demand plans."], ["Banking", "Cash needs per branch."], ["Voice agents", "Call volume by hour."]],
  cards: [["What moves in rolling-origin evaluation?", "The end of the training data."], ["Common hidden leak?", "Using future values of covariates."]],
  more: "Forecasting: Principles and Practice: time series cross-validation.",
});
