import { d, r } from '../../schema';
export default d({
  teach: "You cannot randomise a city-wide launch or a price change for one country, but you can often find a similar group that did not get it. Difference-in-differences compares their **changes**.\n\n### The idea\nThe treated group moved from 100 to 130. A similar untreated group moved from 80 to 90 over the same period. The background change was about 10, so the estimate of the effect is `30 - 10 = 20`. Each group's own starting level cancels out, and so does anything that hit both equally.\n\n### The assumption\n**Parallel trends**: without the change, the two groups would have moved by the same amount. It cannot be proven, because the untreated version of the treated group is never seen. You can make it believable: plot several earlier periods and check the lines ran parallel, and choose a comparison group for good reasons stated in advance.\n\n### Threats\n- The treated group was chosen **because** it was already changing.\n- Something else hit one group at the same time.\n- Spillover: untreated users are affected by the launch, for example by travelling.\n- The mix of people in a group changes between periods.\n- People acted in anticipation before the launch date.\n\n### In regression\n`outcome = a + b*treated + c*after + d*(treated*after)`. The coefficient `d` is the estimate. Errors within a group over time are related, so cluster them by group; with very few groups the uncertainty is hard to judge.\n\n### Staggered launches\nWhen groups start at different times, the simple two-way model can give misleading answers. Use methods designed for staggered adoption.\n\n### Common mistakes\nComparing only after the launch, and skipping the earlier-trend plot.",
  example: { kind: "sql", setup: r`CREATE TABLE sales(city text, period text, orders int); INSERT INTO sales VALUES ('Pune','1 before',100),('Pune','2 after',130),('Delhi','1 before',80),('Delhi','2 after',90);`,
      code: r`WITH c AS (
  SELECT city,
         max(orders) FILTER (WHERE period = '2 after')
       - max(orders) FILTER (WHERE period = '1 before') AS change
  FROM sales GROUP BY city)
SELECT max(change) FILTER (WHERE city = 'Pune') AS treated_change,
       max(change) FILTER (WHERE city = 'Delhi') AS control_change,
       max(change) FILTER (WHERE city = 'Pune')
     - max(change) FILTER (WHERE city = 'Delhi') AS effect
FROM c;`,
      output: "treated_change | control_change | effect\n30 | 10 | 20",
      steps: ["Pune got the new option between the periods and Delhi did not.", "The inner query finds how much each city changed.", "The effect is the Pune change minus the Delhi change.", "It assumes Pune would otherwise have risen by 10, as Delhi did."] },
  practice: [
    { kind: "choice", prompt: "Which plot best supports a difference-in-differences estimate?",
      options: ["Both groups over several periods before the launch, moving in parallel", "The treated group only, over several periods after the launch date", "A pie chart of users per city", "The totals of both groups combined"],
      answer: [0], why: "Earlier parallel movement makes the key assumption believable." },
    { kind: "python", prompt: "Write `did(data)` where `data` maps `(group, after)` to a list of values, group being `\"treated\"` or `\"control\"` and `after` True or False. Use means.",
      starter: r`def did(data):
    mean = lambda v: sum(v) / len(v)
    return mean(data[('treated', True)]) - mean(data[('control', True)])`,
      solution: r`def did(data):
    mean = lambda v: sum(v) / len(v)
    change = lambda g: mean(data[(g, True)]) - mean(data[(g, False)])
    return change('treated') - change('control')`,
      tests: r`d = {('treated', False): [90, 110], ('treated', True): [130, 130], ('control', False): [80], ('control', True): [90]}
assert did(d) == 20` },
    { kind: "python", prompt: "`parallel(treated, control, limit)` should check that the gap between the two series was steady before launch: the largest gap minus the smallest is at most `limit`. It compares the levels instead. Fix it.", bug: true,
      starter: r`def parallel(treated, control, limit):
    return max(abs(t - c) for t, c in zip(treated, control)) <= limit`,
      solution: r`def parallel(treated, control, limit):
    gaps = [t - c for t, c in zip(treated, control)]
    return max(gaps) - min(gaps) <= limit`,
      tests: r`assert parallel([100, 110, 121], [50, 60, 70], 2) is True
assert parallel([100, 110, 130], [100, 101, 102], 2) is False` },
  ],
  held: { kind: "choice", prompt: "A firm launches a feature in its fastest-growing region and compares with a flat region. The estimate will likely:",
      options: ["Overstate the effect, since part of the gap is the faster trend", "Understate the effect, since fast regions have less room left to grow", "Be unbiased, as comparing two regions removes anything they share", "Show no effect, because the trend and the launch cancel each other"],
      answer: [0], why: "The groups were not moving in parallel before the launch." },
  interview: [
    { q: "A new delivery option launched in one city. How do you measure its effect?",
      weak: "Compare orders before and after in that city.",
      strong: "Before and after alone mixes in season and growth. I take similar cities without the option, check the trends were parallel for some months, and take the difference of the changes, then look for other events and spillover.",
      points: ["comparison group", "parallel trends", "other causes"],
      followups: [["No city looks similar. What then?", "A synthetic control: a weighted mix of cities that reproduces the earlier trend."], ["How do you test the method?", "Pretend the launch happened earlier; the estimate should be near zero."], ["How do you report it?", "As an estimate with an interval and the assumption stated."]] },
    { q: "What cancels out in difference-in-differences and what does not?",
      weak: "Everything cancels.",
      strong: "Fixed differences between groups and shocks that hit both equally cancel. Anything that changes one group and not the other at the same time does not.",
      points: ["levels and common shocks", "group-specific shocks remain"] },
  ],
  checked: {"source": "Causal Inference: The Remix (Cunningham), Difference-in-Differences", "url": "https://mixtape.scunning.com/09-difference_in_differences", "date": "24 December 2026"},
});
