import { d, r } from '../../schema';
export default d({
  teach: "A trend that holds in every group can reverse when the groups are added together. Both calculations are correct; they answer different questions.\n\n### How it happens\nThe total rate of an option is a weighted average of its group rates, and the weights are how many cases it had in each group. If one option handled mostly easy cases and the other mostly hard ones, the totals mostly reflect the mix, not the options.\n\nThink of two doctors. One treats the severe patients. That doctor can have a higher success rate for mild cases and for severe cases, yet a lower rate overall.\n\n### Which number to trust\nIt depends on how the data arose, not on the arithmetic. If the grouping factor influences both which option was used and the outcome, it is a **confounder**: compare within groups. If the factor is itself a result of the option, such as whether a user clicked, do not split on it; that would remove part of the effect you are measuring.\n\n### Adjusting\nTo give one fair figure, apply each option's group rates to the same mix of groups, for example the overall mix. This is called **standardisation**.\n\n### In experiments\nRandom assignment makes the mixes similar, so the reversal is unlikely. It can still appear if the traffic split changed during the test, for example 10% to treatment on a sale day and 50% afterwards, and you pool the days.\n\n### In models\nAggregate accuracy can improve while every important slice gets worse. Report results by slice as well as overall.\n\n### Common mistakes\nBelieving the split is always right, searching for splits until one reverses the answer, and pooling periods with different allocation.",
  example: { kind: "sql", setup: r`CREATE TABLE t(variant text, device text, buyers int, users int); INSERT INTO t VALUES ('A','desktop',24,100),('A','mobile',45,900),('B','desktop',180,800),('B','mobile',8,200);`,
      code: r`SELECT variant,
       coalesce(device, 'all') AS device,
       round(100.0 * sum(buyers) / sum(users), 1) AS rate
FROM t
GROUP BY GROUPING SETS ((variant, device), (variant))
ORDER BY device, variant;`,
      output: "variant | device | rate\nA | all | 6.9\nB | all | 18.8\nA | desktop | 24\nB | desktop | 22.5\nA | mobile | 5\nB | mobile | 4",
      steps: ["`GROUPING SETS` gives rates per variant and device, and also per variant overall.", "A beats B on desktop and on mobile.", "Overall B looks far better.", "B had 80% desktop users, who buy much more often; the total mostly reflects that mix."] },
  practice: [
    { kind: "choice", prompt: "Hospital X has a higher death rate than hospital Y overall, but lower for both serious and minor cases. The most likely reason is:",
      options: ["X receives a larger share of serious cases", "The data contains arithmetic errors", "Y is the better choice for every single patient", "Death rates cannot be compared"],
      answer: [0], why: "The overall rate mixes case severity with quality of care." },
    { kind: "python", prompt: "Write `standardised(rates, mix)`: the overall rate if a variant with these group `rates` faced the group counts in `mix`.",
      starter: r`def standardised(rates, mix):
    return sum(rates.values()) / len(rates)`,
      solution: r`def standardised(rates, mix):
    total = sum(mix.values())
    return sum(rates[g] * n / total for g, n in mix.items())`,
      tests: r`assert abs(standardised({'d': 0.24, 'm': 0.05}, {'d': 900, 'm': 1100}) - 0.1355) < 1e-12
assert abs(standardised({'d': 0.5, 'm': 0.1}, {'d': 1, 'm': 3}) - 0.2) < 1e-12` },
    { kind: "sql", prompt: "The query should compare courier on-time rates fairly by showing each courier in each distance band. It pools the bands. Return `courier`, `band`, `rate` (percent, one decimal), sorted by band then courier.", setup: r`CREATE TABLE deliveries(courier text, band text, ontime int, total int); INSERT INTO deliveries VALUES ('fast','far',60,100),('fast','near',19,20),('swift','far',11,20),('swift','near',92,100);`, ordered: true, bug: true,
      starter: r`SELECT courier, round(100.0 * sum(ontime) / sum(total), 1) AS rate
FROM deliveries GROUP BY courier`,
      solution: r`SELECT courier, band, round(100.0 * sum(ontime) / sum(total), 1) AS rate
FROM deliveries GROUP BY courier, band ORDER BY band, courier` },
  ],
  held: { kind: "choice", prompt: "A new checkout raises overall conversion, but among users who reached the payment page it looks worse. Why should you not judge by the payment-page split?",
      options: ["Reaching payment is affected by the change itself, so the two groups there are no longer comparable", "The payment-page group is smaller than the whole, so its result is less precise and should be given less weight", "The overall figure uses every user, and a number based on more users is always the correct one to act on", "Simpson’s paradox only arises in observational data, so a split inside an experiment cannot disagree with the total"],
      answer: [0], why: "If the new flow brings more hesitant users to payment, the rate there falls although more people buy." },
  interview: [
    { q: "Explain Simpson's paradox with an example and what you would do.",
      weak: "It is when statistics lie.",
      strong: "A marketing channel can convert better in every region yet worse in total, because most of its traffic is in a low-converting region. I find what differs in the mix, ask whether it influenced both channel and outcome, and if so compare within groups or standardise to one mix.",
      points: ["mix effect", "causal reasoning", "standardise"],
      followups: [["How do you know which variable to split by?", "From how assignment happened: factors that existed before and affected both choice and outcome."], ["What if you split and the groups become tiny?", "Standardise or model it, and report uncertainty."], ["Can a hidden variable still reverse it again?", "Yes, which is why randomised assignment is stronger than any adjustment."]] },
    { q: "How can pooling experiment days cause a wrong result?",
      weak: "It cannot, because of randomisation.",
      strong: "If the allocation ratio changed during the test, the arms contain different shares of high and low converting days. I analyse within period and combine with common weights, or keep the ratio fixed.",
      points: ["ratio change", "day effect"] },
  ],
  checked: {"source": "Designing Machine Learning Systems, chapter 6, slice-based evaluation", "date": "24 December 2026"},
});
