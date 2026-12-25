import { d, r } from '../../schema';
export default d({
  teach: "A cause is something that, had it been different, would have prevented the problem. Finding it means ruling things out with evidence, not collecting stories that fit.\n\n### State the problem precisely\nWhat, where, when, how much, and compared with what. \"Refunds for late delivery rose from 2% to 6% in Pune from 9 March\" is a problem. \"Customers are unhappy\" is not.\n\n### List candidates as a tree\nSplit into branches that do not overlap, such as demand, supply, product, process and measurement. For each leaf write what you would expect to see **if it were true** and what would rule it out.\n\n### Check cheaply first\nOrder by likelihood and cost to check. Look at timing: a cause must come before the effect. Look at dose: where there was more of the cause, was there more effect? Look at the exceptions: places with the cause and no problem are the most informative.\n\n### Five whys, carefully\nAsking \"why\" repeatedly moves from symptom to process: refunds rose, because deliveries were late, because pickups queued, because the new rota left lunch short. Stop at something you can change. Real problems often have several contributing causes.\n\n### Confirm\nThe strongest confirmation is to remove the cause and see the problem go. Say what you will monitor.\n\nKeep a short written record of what was ruled out and why, so that nobody repeats the same checks and a reviewer can challenge a weak step.\n\n### Blameless\nAsk what in the system let a reasonable person make the mistake. Blame hides information and repairs nothing.\n\n### Common mistakes\nStopping at \"human error\", treating the first correlation as the answer, and fixing without measuring whether it worked.",
  example: { kind: "sql", setup: r`CREATE TABLE d(area text, courier text, orders int, late int); INSERT INTO d VALUES ('north','old',200,10),('north','new',100,21),('south','old',300,15),('south','new',20,1);`,
      code: r`SELECT area, courier, orders, round(100.0 * late / orders, 1) AS late_pct
FROM d ORDER BY area, courier;`,
      output: "area | courier | orders | late_pct\nnorth | new | 100 | 21\nnorth | old | 200 | 5\nsouth | new | 20 | 5\nsouth | old | 300 | 5",
      steps: ["The suspicion is that the new courier causes late deliveries.", "In the north the new courier is late far more often than the old one.", "In the south the new courier is as punctual as the old one, on a very small sample.", "So the courier alone does not explain it: look at what differs in the north, such as volume per rider or distance."] },
  practice: [
    { kind: "choice", prompt: "Refunds rose the week a new courier started. Which evidence best supports the courier as the cause?",
      options: ["Refunds rose only on orders that courier carried, in the same areas and hours", "Both happened in the same week", "Several staff who handle refunds are confident the new courier is to blame", "The courier is cheaper"],
      answer: [0], why: "It compares affected with unaffected orders under the same conditions." },
    { kind: "python", prompt: "Write `drill(rows)` where each row is `(dimension, value, problems, total)`: return the `(dimension, value)` with the highest problem rate among those with at least 100 total.",
      starter: r`def drill(rows):
    return max(rows, key=lambda r: r[2])[:2]`,
      solution: r`def drill(rows):
    big = [r for r in rows if r[3] >= 100]
    d, v, _, _ = max(big, key=lambda r: r[2] / r[3])
    return (d, v)`,
      tests: r`rows = [('city', 'A', 50, 1000), ('app', '2.1', 30, 200), ('hour', '3', 4, 5)]
assert drill(rows) == ('app', '2.1')` },
    { kind: "choice", prompt: "\"The outage happened because an engineer ran the wrong command.\" What is missing from this root cause?",
      options: ["Why the system allowed one command to cause an outage without a check", "The name of the engineer who typed it, so that it does not happen again", "The exact time only", "Nothing, it is complete"],
      answer: [0], why: "Fixing the process prevents the next person doing the same." },
  ],
  held: { kind: "sql", prompt: "Return each `release` with `tickets_per_1000_users` (1 decimal), highest first.", setup: r`CREATE TABLE r(release text, users int, tickets int); INSERT INTO r VALUES ('3.0',20000,60),('3.1',4000,36),('2.9',8000,16);`, ordered: true,
      starter: r`SELECT release, tickets AS tickets_per_1000_users FROM r ORDER BY tickets DESC`,
      solution: r`SELECT release, round(1000.0 * tickets / users, 1) AS tickets_per_1000_users FROM r ORDER BY 2 DESC` },
  interview: [
    { q: "How do you know you found the real cause?",
      weak: "It happened at the same time.",
      strong: "It comes before the effect, affects the places the problem appears and not others, explains most of the size of the change, and removing it, ideally on a test group, brings the metric back.",
      points: ["timing and location", "explains the size", "removal test"],
      followups: [["It explains only half the rise.", "Say so and keep looking for a second contributor."], ["You cannot remove it, such as a festival.", "Compare with a previous festival and with areas where it does not apply."], ["Two causes move together.", "Find cases where only one is present, or change one deliberately."]] },
    { q: "What is wrong with stopping at human error?",
      weak: "Nothing, people make mistakes.",
      strong: "It does not say why the mistake was possible or likely, so nothing changes. I look for missing checks, unclear interfaces and pressure.",
      points: ["system conditions", "no preventive action"] },
  ],
  checked: {"source": "Google SRE book: Blameless Postmortem Culture", "url": "https://sre.google/sre-book/postmortem-culture/", "date": "24 December 2026"},
});
