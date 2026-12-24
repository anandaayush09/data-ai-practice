import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Simpson's paradox and confounding",
  depth: "working",
  understand: {
    what: "A confounder affects both the thing you compare and the outcome. Simpson's paradox is when a trend in every group reverses after combining them.",
    why: "It can make the worse option look better in a summary table.",
    how: "Split by the suspected factor and compare within groups. It happens when the options got very different mixes of easy and hard cases.",
    when: "Comparing anything that was not randomly assigned.",
    misleads: "Splitting by everything also misleads: conditioning on a result of the treatment can create a false effect. Choose what to split by from how the data arose.",
    code: r`A = {"mobile": (81, 87), "desktop": (192, 263)}
B = {"mobile": (234, 270), "desktop": (55, 80)}
# A wins in both segments, B wins overall`,
  },
  practice: [{ kind: "python", prompt: "`data` maps each variant to `{segment: (successes, total)}`. Write `winners(data)` returning `(overall_winner, {segment: winner})`.",
    starter: r`def winners(data):
    return None, {}`,
    solution: r`def winners(data):
    def rate(pairs):
        pairs = list(pairs)
        return sum(p[0] for p in pairs) / sum(p[1] for p in pairs)
    overall = max(data, key=lambda v: rate(data[v].values()))
    segments = next(iter(data.values()))
    return overall, {s: max(data, key=lambda v: rate([data[v][s]])) for s in segments}`,
    tests: r`data = {"A": {"mobile": (81, 87), "desktop": (192, 263)},
        "B": {"mobile": (234, 270), "desktop": (55, 80)}}
assert winners(data) == ("B", {"mobile": "A", "desktop": "A"})` }],
  interview: [{ q: "Conversion is higher for B overall but lower for B on both mobile and desktop. How, and which do you pick?", weak: "The data must be wrong.",
    strong: "B received a larger share of the segment that converts well, so its total is lifted by mix, not quality. Since device affects conversion and was unequal between variants, the within-segment comparison is the fair one. I would also ask why assignment was unbalanced, because that suggests a broken experiment.",
    points: ["unequal mix", "device is a confounder", "compare within segments", "check assignment"] }],
  apply: [["Healthcare", "A hospital treating the hardest cases looks worst overall."], ["Education", "Admission rates by department."], ["Logistics", "A courier given only long routes."]],
  cards: [["What is a confounder?", "A factor that influences both the choice and the outcome."], ["What prevents confounding in experiments?", "Random assignment."]],
  more: "The Book of Why, chapter 6.",
});
