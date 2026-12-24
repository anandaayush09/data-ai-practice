import { d, r } from '../../schema';
export default d({
  teach: "Before running a test, ask whether it could see the effect you care about. If not, it will waste traffic and end in \"no significant difference\".\n\n### Four linked quantities\n**Baseline** rate or variance, the **minimum detectable effect**, the **significance level** and the **power**. Fix three and the sample size follows. Common choices are 0.05 significance and 80% power, meaning an effect of exactly the chosen size would be detected 4 times in 5.\n\n### The square rule\nSample size grows with variance divided by the square of the effect. Halving the effect you want to detect needs about four times the users. This one fact settles most planning arguments.\n\nA rough guide for 80% power at 0.05 two-sided is `n per group = 16 * p * (1 - p) / effect**2`, with the effect as an absolute difference.\n\n### Choosing the effect\nIt is a business input: the smallest change that would be worth shipping. Do not choose it by working backwards from the traffic you have, and do not use the lift you hope for. State whether it is absolute (2.0% to 2.2%) or relative (a 10% lift); confusing them changes the answer enormously.\n\n### From users to days\nDivide the total sample by eligible traffic per day, counting only people who reach the changed screen. Round up to whole weeks so weekdays and weekends are both covered.\n\n### If it is too long\nTarget a metric nearer to the change, include only affected users, reduce variance using behaviour before the test, test a bolder change, or accept that this question cannot be answered by an experiment.\n\n### Common mistakes\nComputing \"observed power\" after the test, which merely restates the p-value, and counting sessions when users are randomised.",
  example: { kind: "python",
      code: r`from math import ceil
base = 0.04
for relative in (0.20, 0.10, 0.05):
    effect = base * relative
    n = ceil(16 * base * (1 - base) / effect ** 2)
    days = ceil(2 * n / 6000)
    print(f'{relative:.0%} lift: {n:,} per group, {days} days')`,
      output: "20% lift: 9,600 per group, 4 days\n10% lift: 38,400 per group, 13 days\n5% lift: 153,600 per group, 52 days",
      steps: ["The baseline conversion is 4% and 6,000 eligible users arrive each day.", "A 20% relative lift means moving from 4% to 4.8%.", "Each time the lift to detect is halved, the sample needs about four times as many users.", "A 5% lift takes nearly two months here, so the plan needs a different metric or a bolder change."] },
  practice: [
    { kind: "choice", prompt: "A test needs 20,000 per group to detect a 2-point change. About how many to detect a 1-point change?",
      options: ["28,000", "40,000", "80,000", "400,000"],
      answer: [2], why: "Half the effect needs about four times the sample." },
    { kind: "python", prompt: "Write `test_days(per_group, groups, daily_users, share)`: days needed when `share` of daily users see the change, rounded up to whole weeks.",
      starter: r`def test_days(per_group, groups, daily_users, share):
    return per_group / daily_users`,
      solution: r`import math
def test_days(per_group, groups, daily_users, share):
    days = per_group * groups / (daily_users * share)
    return math.ceil(days / 7) * 7`,
      tests: r`assert test_days(10000, 2, 5000, 1.0) == 7
assert test_days(10000, 2, 5000, 0.4) == 14
assert test_days(30000, 3, 3000, 0.5) == 63` },
    { kind: "python", prompt: "`rough_n(base, relative_lift)` should use the rule of 16 per group. It treats the relative lift as an absolute difference. Fix it and round up.", bug: true,
      starter: r`import math
def rough_n(base, relative_lift):
    return math.ceil(16 * base * (1 - base) / relative_lift ** 2)`,
      solution: r`import math
def rough_n(base, relative_lift):
    effect = base * relative_lift
    return math.ceil(16 * base * (1 - base) / effect ** 2)`,
      tests: r`assert rough_n(0.1, 0.1) == 14400
assert rough_n(0.5, 0.04) == 10000` },
  ],
  held: { kind: "python", prompt: "Write `detectable(base, per_group)`: the smallest absolute effect that `per_group` users detect by the rule of 16.",
      starter: r`def detectable(base, per_group):
    return 16 / per_group`,
      solution: r`def detectable(base, per_group):
    return (16 * base * (1 - base) / per_group) ** 0.5`,
      tests: r`assert abs(detectable(0.1, 14400) - 0.01) < 1e-12
assert abs(detectable(0.5, 400) - 0.1) < 1e-12` },
  interview: [
    { q: "A manager wants results in three days; you need three weeks. What do you say?",
      weak: "Run it for three days and see.",
      strong: "In three days we could only detect a much larger effect, so a null result would tell us nothing and an early win would likely be exaggerated. I show the effect detectable in three days and offer options: a bolder change, a closer metric, or accepting the risk openly.",
      points: ["show the trade-off", "early results exaggerate", "options"],
      followups: [["Why are early wins exaggerated?", "With little data only unusually large observed differences cross the threshold, so those that do overstate the truth."], ["Why whole weeks?", "Behaviour differs by weekday, and a partial week changes the mix."], ["Could variance reduction help?", "Yes, adjusting for each user's pre-period behaviour can cut the needed sample substantially when past and future behaviour are correlated."]] },
    { q: "What is minimum detectable effect?",
      weak: "The smallest effect the test will show.",
      strong: "The smallest true effect the design would detect with the chosen power. Smaller effects can still come out significant sometimes, but we would usually miss them.",
      points: ["tied to power", "not a guarantee"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 3, Power and Sample Size", "date": "24 December 2026"},
});
