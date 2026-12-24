import { d, r } from '../../schema';
export default d({
  teach: "Framing turns a business wish into something a model can learn and someone can act on. A poor frame cannot be rescued by a better algorithm.\n\n### Start from the decision\nWho does what differently because of the output? \"Reduce late deliveries\" might mean reassigning riders, warning customers or changing the promised time. Each needs a different prediction.\n\n### Define the four parts\n- **Unit**: one row is one order, one customer per month, one machine per day.\n- **Target**: what exactly, and over what window. \"Cancels within 30 days of today\".\n- **Features**: only what is known **at the moment of prediction**.\n- **Action and capacity**: the team can call 200 customers a day, so ranking matters more than a yes or no.\n\n### Choose the task\nClassification for a yes or no, regression for an amount, ranking for an order of priority, forecasting for a series over time. Sometimes the right answer is a rule or a query.\n\n### Metrics\nPick a model metric that tracks the business one: precision in the top 200 if 200 can be acted on. State the baseline: today's rule, the average, last week's value.\n\n### Feedback loops\nOnce the model drives actions, outcomes change. A customer who was called and stayed looks like a false alarm. Keep a small group that is not acted on, so you can still learn the truth.\n\n### Common mistakes\n- Predicting something nobody can change.\n- A target defined by information from the future.\n- Optimising accuracy when the costs of the two errors differ widely.\n- Skipping the baseline, so no one knows whether the model helps.",
  example: { kind: "python",
      code: r`orders = [(5, True), (25, False), (40, True), (12, False), (35, True), (8, False)]
base = sum(late for _, late in orders) / len(orders)
print('share late', base)
flagged = [late for minutes, late in orders if minutes > 30]
print('rule: distance over 30 -> flagged', len(flagged), 'right', sum(flagged))
top2 = sorted(orders, reverse=True)[:2]
print('precision in top 2', sum(late for _, late in top2) / 2)`,
      output: "share late 0.5\nrule: distance over 30 -> flagged 2 right 2\nprecision in top 2 1.0",
      steps: ["Each row is one order, with a feature known before dispatch and the outcome.", "The share late is what random guessing would achieve.", "A simple rule is the baseline any model must beat.", "If only two orders can get help, precision in the top two is the measure that matters."] },
  practice: [
    { kind: "choice", prompt: "A team can call 100 customers a week to stop them leaving. Which metric fits best?",
      options: ["The share of real leavers among the 100 highest scores", "The accuracy of the yes or no label over all customers", "The mean squared error of the predicted probabilities", "The number of customers the model marks as leavers"],
      answer: [0], why: "Capacity fixes how many can be acted on, so judge that list." },
    { kind: "python", prompt: "Write `label(last_seen, today, window)`: True if a customer has been inactive for more than `window` days. Days are integers.",
      starter: r`def label(last_seen, today, window):
    return False`,
      solution: r`def label(last_seen, today, window):
    return today - last_seen > window`,
      tests: r`assert label(1, 40, 30)
assert not label(10, 40, 30)
assert not label(40, 40, 30)` },
    { kind: "python", prompt: "This builds a training row for predicting churn on day `cutoff`, but it counts orders after the cutoff. Fix it.", bug: true,
      starter: r`def order_count(order_days, cutoff):
    return len(order_days)`,
      solution: r`def order_count(order_days, cutoff):
    return sum(1 for d in order_days if d <= cutoff)`,
      tests: r`assert order_count([1, 5, 9, 20], 9) == 3
assert order_count([], 3) == 0
assert order_count([10], 9) == 0` },
  ],
  held: { kind: "python", prompt: "Write `lift_at_k(scores, outcomes, k)`: the share of positives among the k highest scores divided by the share overall.",
      starter: r`def lift_at_k(scores, outcomes, k):
    return 1.0`,
      solution: r`def lift_at_k(scores, outcomes, k):
    top = sorted(zip(scores, outcomes), key=lambda t: -t[0])[:k]
    return (sum(o for _, o in top) / k) / (sum(outcomes) / len(outcomes))`,
      tests: r`assert lift_at_k([0.9, 0.8, 0.2, 0.1], [1, 1, 0, 0], 2) == 2.0
assert lift_at_k([0.1, 0.9], [1, 0], 1) == 0.0` },
  interview: [
    { q: "How would you frame a model to reduce customer churn?",
      weak: "Predict who will churn with XGBoost.",
      strong: "First the action and its capacity, then a target with a window, one row per customer per date, features known by that date, a baseline rule, a metric matching capacity, and a holdout group to measure whether acting helps.",
      points: ["action first", "target and window", "no future data", "measure the effect"],
      followups: [["The model finds people who will leave anyway. Problem?", "Yes: the aim is people whose behaviour changes if contacted, which needs an experiment or uplift modelling."], ["How do you choose the window?", "Long enough for the behaviour to be real, short enough to act, checked against how many return."], ["What is your baseline?", "The current rule or recency alone, on the same test set."]] },
    { q: "When is machine learning the wrong answer?",
      weak: "It is never wrong.",
      strong: "When a rule does the job, data or labels are missing, the cost of errors is too high without review, or nobody will act on the output.",
      points: ["simpler works", "no labels or action"] },
  ],
  checked: {"source": "Designing Machine Learning Systems (Huyen), chapter 1 and 2, when to use machine learning and framing problems", "date": "24 December 2026"},
});
