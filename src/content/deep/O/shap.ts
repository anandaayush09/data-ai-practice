import { d, r } from '../../schema';
export default d({
  teach: "SHAP explains one prediction by sharing it out among the features: how much each pushed the output up or down from the average.\n\n### The idea\nIt comes from Shapley values in game theory. A feature's contribution is its average effect over the orders in which features could be added. The contributions plus the baseline add up exactly to the prediction.\n\n### Reading it\n- **One case**: a list of pushes, the reason codes behind a decision.\n- **Many cases**: average absolute values rank features; a plot of value against contribution shows the direction and shape.\n\nTree models have a fast exact method; other models use sampling approximations.\n\n### What it does not say\nIt explains the **model**, not the world. A large contribution is not a cause, and changing the feature in real life may do nothing.\n\n### Correlated features\nCredit is split between features that carry the same information, so each can look weak. The result also depends on which background data is used for the average.\n\n### Units\nFor a classifier the values are often in log odds, not probability. Say which.\n\n### For customers\nTurn contributions into plain reasons about things the person recognises and can check. \"Recent missed payments\" helps; an engineered ratio does not. A counterfactual, what would have changed the decision, is often more useful.\n\nBefore showing an explanation to anyone, try it on a few cases you understand. If the top reason is surprising, check the data for that row first.\n\n### Common mistakes\n- Presenting SHAP as proof of fairness.\n- Ignoring correlation between features.\n- Forgetting the baseline, so numbers make no sense.\n- Explaining a model that has leakage, and believing the story.",
  example: { kind: "python",
      code: r`from itertools import permutations
base = {'income': 0, 'missed': 0}
x = {'income': 1, 'missed': 1}
def model(v):
    return 50 + 20 * v['income'] - 30 * v['missed'] - 10 * v['income'] * v['missed']
shap = {k: 0 for k in x}
orders = list(permutations(x))
for order in orders:
    current = dict(base)
    for name in order:
        before = model(current)
        current[name] = x[name]
        shap[name] += (model(current) - before) / len(orders)
print('baseline', model(base), 'prediction', model(x))
print('contributions', shap, 'sum', sum(shap.values()))`,
      output: "baseline 50 prediction 30\ncontributions {'income': 15.0, 'missed': -35.0} sum -20.0",
      steps: ["The model has an interaction between the two features.", "Each order of adding features gives a different effect for each.", "Averaging over the orders shares the interaction fairly.", "Baseline plus contributions equals the prediction exactly."] },
  practice: [
    { kind: "choice", prompt: "What do the SHAP values of one row add up to?",
      options: ["The prediction minus the average prediction", "One, since they are shares of the whole", "The accuracy of the model on that row", "The sum of the feature values in the row"],
      answer: [0], why: "This property is called additivity." },
    { kind: "python", prompt: "For an additive model `f = w1*x1 + w2*x2 + ...` with independent features, write `shap_linear(weights, row, means)`.",
      starter: r`def shap_linear(weights, row, means):
    return [w * x for w, x in zip(weights, row)]`,
      solution: r`def shap_linear(weights, row, means):
    return [w * (x - m) for w, x, m in zip(weights, row, means)]`,
      tests: r`assert shap_linear([2, -1], [5, 3], [1, 3]) == [8, 0]
assert shap_linear([1], [0], [4]) == [-4]` },
    { kind: "python", prompt: "`top_reasons(contrib, n)` should list the features that pushed the score **down** most. It returns the largest by size. Fix it.", bug: true,
      starter: r`def top_reasons(contrib, n):
    return sorted(contrib, key=lambda k: -abs(contrib[k]))[:n]`,
      solution: r`def top_reasons(contrib, n):
    down = [k for k in contrib if contrib[k] < 0]
    return sorted(down, key=lambda k: contrib[k])[:n]`,
      tests: r`c = {'income': 40, 'missed': -30, 'age': -5, 'debt': -12}
assert top_reasons(c, 2) == ['missed', 'debt']
assert top_reasons({'a': 1}, 3) == []` },
  ],
  held: { kind: "python", prompt: "Write `importance(rows)`: from a list of dicts of contributions, return feature names ordered by mean absolute value, largest first.",
      starter: r`def importance(rows):
    return []`,
      solution: r`def importance(rows):
    mean = {k: sum(abs(r[k]) for r in rows) / len(rows) for k in rows[0]}
    return sorted(mean, key=lambda k: -mean[k])`,
      tests: r`assert importance([{'a': 1, 'b': -5}, {'a': -2, 'b': 4}]) == ['b', 'a']` },
  interview: [
    { q: "How would you explain a model to a non-technical stakeholder?",
      weak: "Show the SHAP summary plot.",
      strong: "Start with what it predicts and how often it is right in plain numbers, then the few factors that matter with direction and an example case, and say clearly these are associations.",
      points: ["performance in plain words", "few factors with direction", "not causes"],
      followups: [["They ask what to change to improve the score.", "The explanation does not answer that; a causal test or a counterfactual does."], ["Two similar features each look small.", "Group correlated features and report them together."], ["Is a simple model better here?", "If it performs nearly as well, yes: it can be explained exactly."]] },
    { q: "Global versus local explanation?",
      weak: "The same thing.",
      strong: "Local explains one prediction; global summarises behaviour over many, for example mean absolute SHAP or permutation importance.",
      points: ["one case", "overall"] },
  ],
  checked: {"source": "SHAP documentation: introduction to explainable AI with Shapley values", "url": "https://shap.readthedocs.io/en/latest/example_notebooks/overviews/An%20introduction%20to%20explainable%20AI%20with%20Shapley%20values.html", "date": "24 December 2026"},
});
