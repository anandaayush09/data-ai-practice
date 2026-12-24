import { c, r } from '../schema';
export default c({
  title: "Bootstrap",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Resampling the data with replacement to see how much a statistic varies.", why: "Gives intervals for almost any statistic.", how: "Draw many same-size samples, compute the statistic, take percentiles.", when: "Medians, ratios, model metrics.", misleads: "It cannot fix a biased or tiny sample, and dependent data needs block resampling." },
  practice: [{ kind: "python", prompt: "Write `ci(data, stat, n=2000, seed=0)` returning the 2.5th and 97.5th percentiles.", packages: ["numpy"], 
    starter: r`import numpy as np
def ci(data, stat, n=2000, seed=0):
    return (stat(data), stat(data))`,
    solution: r`import numpy as np
def ci(data, stat, n=2000, seed=0):
    g = np.random.default_rng(seed)
    vals = [stat(g.choice(data, len(data))) for _ in range(n)]
    return tuple(np.percentile(vals, [2.5, 97.5]))`,
    tests: r`import numpy as np
x = np.random.default_rng(3).normal(10, 2, 400)
lo, hi = ci(x, np.mean)
assert lo < x.mean() < hi
assert 0.3 < hi - lo < 0.5` }],
  interview: [{ q: "When would you use the bootstrap?", weak: "When there is too little data.", strong: "When there is no easy formula for the uncertainty, such as a median or a difference in AUC, and the sample is reasonably representative.", points: ["no formula needed", "resample with replacement", "limits"] }],
  apply: [["E-commerce", "Median order value."], ["Healthcare", "Median waiting time."], ["Developer tools", "p95 latency interval."]],
  cards: [["With or without replacement?", "With."], ["Sample size of each draw?", "Same as the data."]],
  more: "Practical Statistics: the bootstrap.",
});
