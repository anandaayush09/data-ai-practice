import { d, r } from '../../schema';
export default d({
  teach: "Features turn raw records into what a model can use. On tabular data this usually matters more than the choice of algorithm.\n\n### Aggregate to the unit of prediction\nFrom many transactions to one row per customer as of a date: counts, sums, averages and **recency** over several windows. Changes between windows, such as this month against the last three, often carry the signal.\n\n### Dates and time\nDay of week, month, holidays, time since an event. Encode cycles as sine and cosine where a model needs them.\n\n### Categories\nOne-hot for a few values. For many, frequency or **target encoding**, computed inside training folds with smoothing, or it leaks.\n\n### Numbers\nLogs for skewed amounts, ratios that mean something, bins for scorecards. Trees need no scaling; linear and distance models do.\n\n### Missing values\nImpute simply and add a flag saying it was missing: the absence is often informative.\n\n### Text and places\nCounts, embeddings; distance to a store, area averages.\n\n### Discipline\nEvery feature needs a definition, a moment when it is known, and the same code in training and serving. Start with a handful of ideas from people who know the business, add in groups, and keep what improves validation.\n\nKeep a short note for each feature saying what it means, which tables it comes from and when its value is available. That note is what lets someone else check it for leakage and rebuild it in production.\n\n### Common mistakes\n- Windows that include the outcome period.\n- Target encoding on all the data.\n- Hundreds of near-identical columns nobody can maintain.\n- A feature that cannot be computed live in time.",
  example: { kind: "python",
      code: r`orders = [('a', 1, 200), ('a', 20, 500), ('a', 55, 100), ('b', 58, 900), ('a', 75, 999)]
today = 60
for user in ('a', 'b'):
    past = [(d, v) for u, d, v in orders if u == user and d <= today]
    recent = [v for d, v in past if today - d < 30]
    print(user, {'orders': len(past), 'spend_30d': sum(recent), 'recency': today - max(d for d, _ in past), 'avg': round(sum(v for _, v in past) / len(past), 1)})`,
      output: "a {'orders': 3, 'spend_30d': 100, 'recency': 5, 'avg': 266.7}\nb {'orders': 1, 'spend_30d': 900, 'recency': 2, 'avg': 900.0}",
      steps: ["Raw data has one row per order; the model needs one row per customer.", "Only orders up to the prediction day are used, so day 75 is ignored.", "Spend in the last 30 days and days since the last order capture recent behaviour.", "The same function must run in training and in production."] },
  practice: [
    { kind: "choice", prompt: "A feature is the average target of each city, computed on all the data. What is wrong?",
      options: ["Each row’s own outcome is inside its feature, which leaks", "Cities with few rows are dropped from the training data", "The averages cannot be used by tree-based models", "The feature has too few values to be worth keeping"],
      answer: [0], why: "Compute it on training folds only, with smoothing." },
    { kind: "python", prompt: "Write `recency(event_days, today)`: days since the latest event on or before today, or None.",
      starter: r`def recency(event_days, today):
    return today`,
      solution: r`def recency(event_days, today):
    past = [d for d in event_days if d <= today]
    return today - max(past) if past else None`,
      tests: r`assert recency([1, 8, 20], 10) == 2
assert recency([], 5) is None
assert recency([9], 5) is None` },
    { kind: "python", prompt: "This target encoding gives a city seen once the full weight of one outcome. Smooth it: `(sum + m * overall) / (count + m)`.", bug: true,
      starter: r`def encode(rows, m):
    out = {}
    for city, y in rows:
        out.setdefault(city, []).append(y)
    return {c: sum(v) / len(v) for c, v in out.items()}`,
      solution: r`def encode(rows, m):
    overall = sum(y for _, y in rows) / len(rows)
    out = {}
    for city, y in rows:
        out.setdefault(city, []).append(y)
    return {c: (sum(v) + m * overall) / (len(v) + m) for c, v in out.items()}`,
      tests: r`rows = [('a', 1), ('b', 0), ('b', 0), ('b', 0)]
r = encode(rows, 4)
assert abs(r['a'] - (1 + 4 * 0.25) / 5) < 1e-9
assert abs(r['b'] - (0 + 4 * 0.25) / 7) < 1e-9` },
  ],
  held: { kind: "python", prompt: "Write `add_missing_flag(values, fill)`: return `(filled, flags)` where flags are 1 for originally missing.",
      starter: r`def add_missing_flag(values, fill):
    return values, []`,
      solution: r`def add_missing_flag(values, fill):
    return [fill if v is None else v for v in values], [int(v is None) for v in values]`,
      tests: r`assert add_missing_flag([1, None, 3], 0) == ([1, 0, 3], [0, 1, 0])` },
  interview: [
    { q: "What features would you build for predicting a late payment?",
      weak: "All the columns we have.",
      strong: "Past payment behaviour in several windows, amount against usual, time since last late payment, utilisation, tenure, calendar effects, each as of the prediction date, then check which improve validation.",
      points: ["history in windows", "relative to usual", "as of date"],
      followups: [["Which is most likely to leak?", "Anything updated after the due date, such as reminder counts or account status."], ["A feature is expensive to compute live.", "Precompute it on a schedule or drop it if it adds little."], ["How do you pick among hundreds?", "Group them, test group by group, and prefer stable ones over marginal gains."]] },
    { q: "Does a boosted model need scaling?",
      weak: "Yes, always.",
      strong: "No: tree splits depend only on order. Linear, distance-based and neural models do.",
      points: ["order only", "which models need it"] },
  ],
  checked: {"source": "Designing Machine Learning Systems (Huyen), chapter 5, Feature Engineering", "date": "24 December 2026"},
});
