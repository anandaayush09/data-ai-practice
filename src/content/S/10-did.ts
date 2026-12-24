import { c, r } from '../schema';
export default c({
  title: "Difference-in-differences",
  depth: "working",
  level: { da: 0 },
  understand: {
    what: "The change in the treated group minus the change in an untreated group over the same period.",
    why: "It removes fixed differences between the groups and changes that hit both.",
    how: "Get before and after outcomes for both groups, plot earlier periods to see they moved in parallel, then take the double difference.",
    when: "A change rolled out to some regions or customers at a known time.",
    alternatives: "Synthetic control, a staggered rollout analysis, an experiment.",
    misleads: "If the groups were already drifting apart, the estimate is that drift. Another event hitting only one group looks like your effect.",
    code: r`effect = (treated_after - treated_before) - (control_after - control_before)`,
  },
  practice: [
    { kind: "sql", prompt: "A feature launched in `Pune` between the two periods; `Delhi` did not get it. Return one value, `effect`.",
      setup: "CREATE TABLE sales(city text, period text, orders numeric); INSERT INTO sales VALUES ('Pune','before',100),('Pune','after',150),('Delhi','before',200),('Delhi','after',220);",
      starter: "SELECT 0 AS effect",
      solution: "SELECT SUM(CASE WHEN city='Pune' AND period='after' THEN orders WHEN city='Pune' THEN -orders WHEN period='after' THEN -orders ELSE orders END) AS effect FROM sales" },
  ],
  interview: [{ q: "A new delivery option launched in one city. How do you measure its effect?", weak: "Compare that city before and after.",
    strong: "Before-and-after mixes in season and trend. I pick similar cities without it, check their earlier trends run parallel, and compare the changes. I also look for anything else that happened only in the launch city.",
    points: ["control group", "parallel trends", "other events"] }],
  apply: [["HR", "A policy change in one office."], ["Logistics", "A new routing system in one hub."], ["Banking", "A fee change for one account type."]],
  cards: [["The key assumption of DiD?", "Parallel trends without the treatment."], ["What does the second difference remove?", "Changes common to both groups."]],
  more: "Search: Causal Inference for the Brave and True: difference-in-differences.",
});
