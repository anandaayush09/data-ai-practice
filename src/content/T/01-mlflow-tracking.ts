import { c, r } from '../schema';
export default c({
  title: "Experiment tracking with MLflow",
  depth: "working",
  understand: {
    what: "Recording the parameters, data version, metrics and model of every training run.",
    why: "Without it you cannot say which run produced the model in use or repeat it.",
    how: "Start a run, log parameters and metrics, save the model and note the data and code version.",
    when: "From the second experiment onwards.",
    misleads: "A logged score is meaningless if the split or data changed between runs.",
    code: r`with mlflow.start_run():
    mlflow.log_params({"C": 0.1, "data_version": "2026-11"})
    mlflow.log_metric("auc", auc)`,
  },
  practice: [
    { kind: "python", prompt: "Write `best(runs, metric)`: among runs with the same `data_version` as the latest run (the last in the list), return the `id` with the highest metric.", 
      starter: r`def best(runs, metric):
    return max(runs, key=lambda r: r[metric])["id"]`,
      solution: r`def best(runs, metric):
    version = runs[-1]["data_version"]
    return max((r for r in runs if r["data_version"] == version), key=lambda r: r[metric])["id"]`,
      tests: r`runs = [{"id": "a", "data_version": 1, "auc": 0.99}, {"id": "b", "data_version": 2, "auc": 0.70}, {"id": "c", "data_version": 2, "auc": 0.74}]
assert best(runs, "auc") == "c"` },
  ],
  interview: [{ q: "How do you keep experiments reproducible?", weak: "I name files model_final_v2.",
    strong: "Every run records code commit, data snapshot, parameters, seed, metrics and the artifact, so any result can be traced and rerun.",
    points: ["code, data and parameters", "traceable artifact"] }],
  apply: [["Banking", "Auditing which data trained a risk model."], ["Healthcare", "Reproducing a validated model."], ["E-commerce", "Comparing ranking experiments."]],
  cards: [["What four things identify a run?", "Code, data, parameters and environment."], ["Why log the data version?", "Scores from different data are not comparable."]],
  more: "MLflow Tracking quickstart.",
});
