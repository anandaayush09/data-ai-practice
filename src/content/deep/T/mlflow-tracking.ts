import { d, r } from '../../schema';
export default d({
  teach: "Training a model involves many tries. **Experiment tracking** records each one so you can compare them and rebuild the good one. **MLflow Tracking** is a common tool for it.\n\n### What a run records\n- **Parameters:** the settings you chose, such as depth or learning rate.\n- **Metrics:** the results, such as AUC or error, possibly over steps.\n- **Artifacts:** files, such as the model, plots and predictions.\n- **Tags and code version:** who ran it and which commit.\n\nRuns are grouped into **experiments**, and the interface lets you sort and compare them.\n\n### What makes a result reproducible\nMetrics alone are not enough. You also need the **data version**, the **split**, the random seed, the code commit and the library versions. Two scores are only comparable when they were measured on the same test data.\n\n### Choosing a winner\nDecide the metric before looking. Compare against a simple baseline. A tiny gain may be noise: repeat with other seeds or folds. Look at important segments, not only the total.\n\n### From run to release\nThe chosen model is registered with a version, linked back to its run, so anyone can answer \"which data trained the model now in production?\"\n\n### In a small team\nEven a table with these columns is far better than filenames such as `model_final_v3`. The habit matters more than the tool.\n\n### In an interview\nDescribe one comparison you made: what you changed, what you held fixed, which run won and by how much. That shows method better than naming the tool.\n\n### Common mistakes\n- Logging the score but not the data version.\n- Tuning on the test set.\n- Saving only the best run.\n- Changing two things and crediting one.",
  example: { kind: "python",
      code: r`runs = [{'run': 'a', 'data': 'v1', 'depth': 3, 'auc': 0.81},
        {'run': 'b', 'data': 'v1', 'depth': 8, 'auc': 0.83},
        {'run': 'c', 'data': 'v2', 'depth': 8, 'auc': 0.90}]
for data in ('v1', 'v2'):
    same = [r for r in runs if r['data'] == data]
    best = max(same, key=lambda r: r['auc'])
    print(data, 'best:', best['run'], 'depth', best['depth'], 'auc', best['auc'])`,
      output: "v1 best: b depth 8 auc 0.83\nv2 best: c depth 8 auc 0.9",
      steps: ["Each run keeps its settings, result and data version.", "Runs are compared only within the same data.", "Run c scores highest but on different data.", "So it cannot be called better than run b."] },
  practice: [
    { kind: "choice", prompt: "A new run scores higher than last month's. What must be the same before you say it is better?",
      options: ["The test data and the way that it was split off from the training data", "The name of the run and the person who happened to start the training", "The time of day at which each of the two training jobs was started off", "The amount of disk space that the two saved model files both take up"],
      answer: [0], why: "Otherwise the scores measure different things." },
    { kind: "python", prompt: "Write `diff(a, b)`: given two runs' parameter dicts, return `{name: (a_value, b_value)}` for those that differ, using `None` when missing.",
      starter: r`def diff(a, b):
    return {}`,
      solution: r`def diff(a, b):
    return {k: (a.get(k), b.get(k)) for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)}`,
      tests: r`assert diff({'d': 3, 'lr': 0.1}, {'d': 5, 'lr': 0.1, 'n': 100}) == {'d': (3, 5), 'n': (None, 100)}
assert diff({}, {}) == {}` },
    { kind: "python", prompt: "This fingerprint changes when rows are only reordered, so identical data looks new. Fix `data_version`.", bug: true,
      starter: r`import hashlib
def data_version(rows):
    return hashlib.sha256(repr(rows).encode()).hexdigest()[:8]`,
      solution: r`import hashlib
def data_version(rows):
    return hashlib.sha256(repr(sorted(rows)).encode()).hexdigest()[:8]`,
      tests: r`a = [(1, 'x'), (2, 'y')]
assert data_version(a) == data_version(a[::-1])
assert data_version(a) != data_version([(1, 'x'), (2, 'z')])` },
  ],
  held: { kind: "python", prompt: "Write `real_gain(base, new, noise)`: both are lists of scores from several seeds. True only if the difference of the means is above `noise`.",
      starter: r`def real_gain(base, new, noise):
    return max(new) > max(base)`,
      solution: r`def real_gain(base, new, noise):
    return sum(new) / len(new) - sum(base) / len(base) > noise`,
      tests: r`assert not real_gain([0.80, 0.82], [0.83, 0.79], 0.005)
assert real_gain([0.80, 0.81], [0.84, 0.85], 0.01)` },
  interview: [
    { q: "How do you keep experiments reproducible?",
      weak: "Save the best model file.",
      strong: "Each run records parameters, metrics, artifacts, code commit, data version, split, seed and environment, in one tracking tool, and the released model links back to its run.",
      points: ["code, data and settings", "seed and environment", "model linked to run"],
      followups: [["The data is a table that keeps changing.", "Snapshot it or filter by a fixed date and store the query and a fingerprint."], ["Two runs with the same settings differ.", "Randomness or parallel work; fix seeds where possible and report the spread."], ["How do you know which model is live?", "A registry with versions and a deployment record that logs the version with each prediction."]] },
    { q: "What is the difference between a parameter and a metric in tracking?",
      weak: "They are the same thing.",
      strong: "A parameter is a setting chosen before training; a metric is a measured result, which may be logged over time.",
      points: ["chosen setting", "measured result"] },
  ],
  checked: {"source": "MLflow documentation: Tracking", "url": "https://mlflow.org/docs/latest/ml/tracking/", "date": "24 December 2026"},
});
