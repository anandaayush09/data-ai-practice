import { d, r } from '../../schema';
export default d({
  teach: "Credit risk often uses a **scorecard**: logistic regression on binned features, turned into points that add up. It is transparent and easy to audit.\n\n### Binning\nEach feature is cut into ranges with a sensible trend, such as income bands. Rare or missing values get their own bin. Aim for enough goods and bads in every bin.\n\n### Weight of evidence\nFor a bin, `WoE = ln(share of all goods in it / share of all bads in it)`. Positive means safer than average, negative riskier. Replacing values with WoE puts every feature on one scale and handles non-linear shapes.\n\n### Information value\n`IV = sum over bins of (good share - bad share) * WoE`. It ranks how much a feature separates goods from bads. Rough guide: under 0.02 useless, 0.1 to 0.3 medium, above 0.5 suspicious and worth checking for leakage.\n\n### Points\nThe model's log odds are rescaled so that, for example, every 20 points doubles the odds of being good. Each bin gets a number of points, and a person's score is the sum, so reasons for a low score are obvious.\n\n### Validation\nCheck Gini and KS for separation, stability of the score over time with PSI, calibration of default rates, and behaviour by vintage.\n\n### Reject inference\nOutcomes exist only for approved applicants, so the model learns from a filtered group. State this limit.\n\n### Common mistakes\n- Bins with no bads, giving infinite WoE.\n- Trends that make no business sense.\n- Choosing bins on test data.\n- Keeping a variable with very high IV without checking it.",
  example: { kind: "python",
      code: r`import math
bins = {'low': (100, 40), 'mid': (300, 40), 'high': (600, 20)}
goods = sum(g for g, _ in bins.values())
bads = sum(b for _, b in bins.values())
iv = 0
for name, (g, b) in bins.items():
    woe = math.log((g / goods) / (b / bads))
    iv += (g / goods - b / bads) * woe
    print(f'{name}: goods {g / goods:.2f} bads {b / bads:.2f} woe {woe:+.2f}')
print('IV', round(iv, 3))`,
      output: "low: goods 0.10 bads 0.40 woe -1.39\nmid: goods 0.30 bads 0.40 woe -0.29\nhigh: goods 0.60 bads 0.20 woe +1.10\nIV 0.884",
      steps: ["Each income band has a count of good and bad loans.", "A band with a larger share of bads than goods has negative WoE.", "WoE rises with income, a sensible trend.", "IV above 0.5 here says the split is very strong, so it should be checked."] },
  practice: [
    { kind: "choice", prompt: "A bin holds 30% of all goods and 10% of all bads. What is its weight of evidence?",
      options: ["Positive, so the bin is safer than average", "Negative, so the bin is riskier than average", "Zero, since both shares are below one half", "Undefined until the bad rate is also given"],
      answer: [0], why: "ln(0.30 / 0.10) is above zero." },
    { kind: "python", prompt: "Write `points(log_odds, base_points, base_odds, pdo)`: score = base_points at base_odds, and `pdo` more points each time the good:bad odds double.",
      starter: r`import math

def points(log_odds, base_points, base_odds, pdo):
    return base_points`,
      solution: r`import math

def points(log_odds, base_points, base_odds, pdo):
    return base_points + pdo * (log_odds - math.log(base_odds)) / math.log(2)`,
      tests: r`import math
assert abs(points(math.log(50), 600, 50, 20) - 600) < 1e-9
assert abs(points(math.log(100), 600, 50, 20) - 620) < 1e-9
assert abs(points(math.log(25), 600, 50, 20) - 580) < 1e-9` },
    { kind: "python", prompt: "A bin with zero bads makes WoE infinite. Add 0.5 to both counts of a bin (and use the adjusted totals).", bug: true,
      starter: r`import math

def woe(bins):
    g = sum(x for x, _ in bins)
    b = sum(y for _, y in bins)
    return [math.log((x / g) / (y / b)) for x, y in bins]`,
      solution: r`import math

def woe(bins):
    adj = [(x + 0.5, y + 0.5) for x, y in bins]
    g = sum(x for x, _ in adj)
    b = sum(y for _, y in adj)
    return [math.log((x / g) / (y / b)) for x, y in adj]`,
      tests: r`import math
out = woe([(10, 0), (10, 10)])
assert all(math.isfinite(v) for v in out)
assert out[0] > 0 > out[1]` },
  ],
  held: { kind: "python", prompt: "Write `assign_bin(value, edges)`: the index of the first edge greater than `value`, or `len(edges)`; `None` goes to -1.",
      starter: r`def assign_bin(value, edges):
    return 0`,
      solution: r`def assign_bin(value, edges):
    if value is None:
        return -1
    for i, e in enumerate(edges):
        if value < e:
            return i
    return len(edges)`,
      tests: r`assert assign_bin(10, [20, 40]) == 0
assert assign_bin(20, [20, 40]) == 1
assert assign_bin(99, [20, 40]) == 2
assert assign_bin(None, [20]) == -1` },
  interview: [
    { q: "Why are scorecards still used when boosting scores higher?",
      weak: "Banks are old-fashioned.",
      strong: "They are transparent, stable, easy to monitor and give reasons for each decision, which regulation and operations need. A stronger model must justify the loss of that.",
      points: ["transparency", "reason codes", "stability"],
      followups: [["How would you use both?", "Boosting as a challenger to find signal, then feed it back as features or bins."], ["What is reject inference?", "Trying to account for unknown outcomes of declined applicants; it rests on assumptions I would state."], ["How do you monitor a scorecard?", "PSI of score and variables, Gini and KS by vintage, and default rates against expected."]] },
    { q: "What does a very high IV suggest?",
      weak: "A great feature.",
      strong: "Possible leakage or a feature that encodes the outcome; I check how and when it is recorded.",
      points: ["check for leakage", "when it is recorded"] },
  ],
  checked: {"source": "ML Resource, Part II: classical machine learning; scorecard formulas verified by the tests", "date": "24 December 2026"},
});
