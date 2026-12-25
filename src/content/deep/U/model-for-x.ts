import { d, r } from '../../schema';
export default d({
  teach: "\"Build a model to predict churn\" is not a specification. The framing decides whether the work is useful, and interviewers test it before any algorithm.\n\n### Seven questions\n1. **What decision** will the prediction change, and who acts?\n2. **What is one row**: a customer, an order, a customer each month?\n3. **What exactly is the label**, over what window? \"No order in the next 60 days.\"\n4. **What is known at prediction time?** Only that may be an input.\n5. **What baseline** must it beat? A rule, or last period's value.\n6. **What do the two errors cost?** This sets the threshold.\n7. **How will success be measured** in the business, beyond a model score?\n\n### Is a model needed?\nIf a simple rule serves, or nobody can act on the score, or labels do not exist, say so.\n\nAsk also how often a prediction is needed and how fresh it must be. A monthly list for a sales team and a score during checkout are very different systems.\n\n### Leakage\nInputs recorded after the outcome, such as \"cancellation reason\", give wonderful scores that vanish in use. So does splitting randomly when the future must be predicted: split by time.\n\n### Prediction is not persuasion\nA churn score says who is likely to leave, not who can be kept. Some would stay anyway and some cannot be saved. To learn who responds, hold out a random group from the action.\n\n### After launch\nMonitor inputs, scores and outcomes, decide when to retrain, and keep a fallback.\n\n### Common mistakes\nChoosing the algorithm first, a label nobody defined, and reporting accuracy on a rare outcome.",
  example: { kind: "python",
      code: r`from datetime import date, timedelta
orders = {'A': [date(2026, 1, 5), date(2026, 2, 20)], 'B': [date(2026, 1, 10)], 'C': [date(2026, 2, 27), date(2026, 4, 2)]}
cutoff = date(2026, 3, 1)
for cust, ds in orders.items():
    past = [d for d in ds if d < cutoff]
    future = [d for d in ds if cutoff <= d < cutoff + timedelta(days=60)]
    print(cust, 'days_since_last', (cutoff - max(past)).days,
          'orders_before', len(past), 'churned', int(not future))`,
      output: "A days_since_last 9 orders_before 2 churned 1\nB days_since_last 50 orders_before 1 churned 1\nC days_since_last 2 orders_before 1 churned 0",
      steps: ["The cutoff is the moment the prediction is made.", "Inputs use only orders before it.", "The label looks only at the 60 days after it.", "Keeping the two apart in code is the simplest protection against leakage."] },
  practice: [
    { kind: "choice", prompt: "Which input leaks in a model that predicts loan default at the time of application?",
      options: ["Number of missed payments on this loan", "Income stated on the application", "Age of the credit history", "The loan amount the applicant requested"],
      answer: [0], why: "Missed payments on this loan happen after the decision." },
    { kind: "python", prompt: "Write `label(order_days, cutoff, window)`: 1 if there is no order with `cutoff <= day < cutoff + window`, else 0. Return `None` if the customer had no order before the cutoff.",
      starter: r`def label(order_days, cutoff, window):
    return 0 if order_days else 1`,
      solution: r`def label(order_days, cutoff, window):
    if not any(d < cutoff for d in order_days):
        return None
    return 0 if any(cutoff <= d < cutoff + window for d in order_days) else 1`,
      tests: r`assert label([5, 70], 60, 30) == 0
assert label([5, 95], 60, 30) == 1
assert label([80], 60, 30) is None` },
    { kind: "choice", prompt: "A churn model reaches 0.99 AUC in testing. What is the most sensible reaction?",
      options: ["Look for leakage, especially inputs filled in after customers left", "Deploy it immediately, because the test score could hardly be better", "Add more trees", "Report 99% accuracy to leadership"],
      answer: [0], why: "Results far above what is plausible usually mean the answer is in the inputs." },
  ],
  held: { kind: "python", prompt: "Write `worth_contacting(p_leave, p_saved, value, cost)`: true if the expected value kept exceeds the cost.",
      starter: r`def worth_contacting(p_leave, p_saved, value, cost):
    return p_leave > 0.5`,
      solution: r`def worth_contacting(p_leave, p_saved, value, cost):
    return p_leave * p_saved * value > cost`,
      tests: r`assert worth_contacting(0.3, 0.5, 1000, 100) is True
assert worth_contacting(0.9, 0.01, 1000, 100) is False` },
  interview: [
    { q: "We want a model to reduce churn. Where do you start?",
      weak: "Collect all the data and train XGBoost.",
      strong: "With the action: what would we do for a customer flagged, and what does it cost. Then define churn and the window, build inputs known at that time, set a simple rule as baseline, split by time, and plan a holdout to measure whether acting on the score reduces churn.",
      points: ["action first", "label and timing", "measure the business effect"],
      followups: [["There is no action available yet.", "Then I analyse why customers leave and design one first; a score alone changes nothing."], ["Which metric would you show?", "Precision and recall at the number of customers the team can contact, then the retention difference against the holdout."], ["The model works, but churn does not fall.", "The offer does not change behaviour for those targeted; test offers, or model who responds."]] },
    { q: "What is a good baseline?",
      weak: "Random guessing.",
      strong: "The simplest thing the business could do today, such as contacting everyone inactive for 30 days. The model must beat that by enough to justify its upkeep.",
      points: ["current practice", "justify complexity"] },
  ],
  checked: {"source": "Google Machine Learning: Framing an ML problem", "url": "https://developers.google.com/machine-learning/problem-framing/ml-framing", "date": "24 December 2026"},
});
