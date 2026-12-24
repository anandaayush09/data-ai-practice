import { d, r } from '../../schema';
export default d({
  teach: "The bootstrap estimates how much a number would vary across samples by resampling the one sample you have.\n\n### The method\n1. Draw n items from your n items **with replacement**.\n2. Compute the statistic.\n3. Repeat thousands of times.\n4. The spread of the results estimates the uncertainty. The 2.5th and 97.5th percentiles give a simple 95% interval.\n\n### Why it is useful\nIt works for statistics with no easy formula, such as a median, a ratio, AUC or the difference between two models.\n\n### Comparing two groups\nResample each group separately and take the difference each time. For **paired** data, such as two models on the same cases, resample the cases and compute both on the same resample; resampling them separately throws the pairing away and widens the interval.\n\n### Respect the unit\nResample the independent unit. With many rows per customer, resample customers. With time series, resample blocks, since neighbouring points are related.\n\n### Limits\nIt cannot repair a biased sample. With very small samples it is unreliable, and for extremes such as the maximum it fails. It costs computation.\n\n### Reproducibility\nSet a random seed, and report the number of resamples.\n\n### Do not confuse\nThe bootstrap resamples to measure uncertainty. Bagging resamples to build many models. A permutation test shuffles labels to test whether a difference could be chance.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`import random
rng = random.Random(1)
a = [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1]
b = [1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1]
n = len(a)
def interval(diffs):
    s = sorted(diffs)
    return round(s[int(0.025 * len(s))], 2), round(s[int(0.975 * len(s))], 2)
paired, separate = [], []
for _ in range(5000):
    i = [rng.randrange(n) for _ in range(n)]
    paired.append(sum(a[k] - b[k] for k in i) / n)
    j = [rng.randrange(n) for _ in range(n)]
    separate.append(sum(a[k] for k in i) / n - sum(b[k] for k in j) / n)
print('difference', round((sum(a) - sum(b)) / n, 2))
print('paired  ', interval(paired))
print('separate', interval(separate))`,
      output: "difference 0.2\npaired   (0.05, 0.4)\nseparate (-0.1, 0.5)",
      steps: ["Two models answered the same twenty cases: 1 is correct.", "The paired method resamples cases and compares both models on each.", "The separate method ignores that they saw the same cases.", "The paired interval is much narrower, because case difficulty cancels."] },
  practice: [
    { kind: "python", prompt: "Write `resample(data, rng)` returning a list of the same length drawn with replacement, using `rng.randrange`.",
      starter: r`def resample(data, rng):
    return list(data)`,
      solution: r`def resample(data, rng):
    return [data[rng.randrange(len(data))] for _ in data]`,
      tests: r`import random
d = list(range(100))
s = resample(d, random.Random(3))
assert len(s) == 100 and set(s) <= set(d) and len(set(s)) < 80` },
    { kind: "python", prompt: "Write `perm_p(a, b, n, seed)`: a permutation test for a difference in means. Shuffle the pooled values n times and return the share with an absolute difference at least as large as observed.",
      starter: r`def perm_p(a, b, n=2000, seed=0):
    return 1.0`,
      solution: r`import random
def perm_p(a, b, n=2000, seed=0):
    rng = random.Random(seed)
    mean = lambda v: sum(v) / len(v)
    seen = abs(mean(a) - mean(b))
    pool = list(a) + list(b)
    hits = 0
    for _ in range(n):
        rng.shuffle(pool)
        hits += abs(mean(pool[:len(a)]) - mean(pool[len(a):])) >= seen - 1e-12
    return hits / n`,
      tests: r`assert perm_p([10, 11, 12, 13, 14], [1, 2, 3, 4, 5]) < 0.02
assert perm_p([1, 2, 3], [1, 2, 3]) == 1.0` },
    { kind: "python", prompt: "`user_resample(rows, rng)` resamples rows, but one user has many rows. Resample **users** with replacement and return all the rows of each pick. Rows are `(user, value)`.", bug: true,
      starter: r`def user_resample(rows, rng):
    return [rows[rng.randrange(len(rows))] for _ in rows]`,
      solution: r`def user_resample(rows, rng):
    by_user = {}
    for r in rows:
        by_user.setdefault(r[0], []).append(r)
    users = list(by_user)
    out = []
    for _ in users:
        out.extend(by_user[users[rng.randrange(len(users))]])
    return out`,
      tests: r`import random
rows = [('a', i) for i in range(50)] + [('b', 1), ('c', 2)]
for seed in range(20):
    s = user_resample(rows, random.Random(seed))
    a = sum(1 for u, _ in s if u == 'a')
    assert a % 50 == 0
    assert a // 50 + sum(1 for u, _ in s if u != 'a') == 3` },
  ],
  held: { kind: "python", prompt: "Write `percentile_interval(values, level=0.95)` returning the low and high ends by index `int(q * len)` of the sorted values, clamped to the last index.",
      starter: r`def percentile_interval(values, level=0.95):
    return (min(values), max(values))`,
      solution: r`def percentile_interval(values, level=0.95):
    s = sorted(values)
    tail = (1 - level) / 2
    pick = lambda q: s[min(len(s) - 1, int(q * len(s) + 1e-9))]
    return (pick(tail), pick(1 - tail))`,
      tests: r`v = list(range(1000))
assert percentile_interval(v) == (25, 975)
assert percentile_interval(v, 0.9) == (50, 950)
assert percentile_interval([7]) == (7, 7)` },
  interview: [
    { q: "When would you use the bootstrap?",
      weak: "When the data is small.",
      strong: "When I need the uncertainty of a statistic with no simple formula, or cannot trust its assumptions: medians, ratios, model metrics. I resample the independent unit and report a percentile interval.",
      points: ["no formula", "resample the right unit", "interval"],
      followups: [["Does it fix a small or biased sample?", "No. It only reflects the variation present in the sample."], ["Comparing two models?", "Resample the same test cases for both and look at the difference."], ["Time series?", "Block bootstrap, keeping neighbouring points together."]] },
    { q: "Bootstrap against permutation test?",
      weak: "The same.",
      strong: "The bootstrap resamples with replacement to estimate uncertainty; a permutation test shuffles group labels to see how often chance gives a difference as large.",
      points: ["with replacement", "shuffle labels"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 2, The Bootstrap", "date": "24 December 2026"},
});
