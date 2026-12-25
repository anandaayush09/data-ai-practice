import { d, r } from '../../schema';
export default d({
  teach: "Run twenty tests on changes that do nothing, each at 0.05, and on average one will look significant. Looking in many places guarantees finds.\n\n### How fast it grows\nWith independent tests of true nulls, the chance of at least one false positive is `1 - 0.95 ** m`: about 40% for 10 tests and 64% for 20. The \"tests\" include metrics, segments, variants, time windows and repeated looks, including the ones you tried and dropped.\n\n### Controlling it\n**Bonferroni** uses a threshold of 0.05 divided by the number of tests. It limits the chance of any false positive and is simple, but costs power when there are many tests.\n\n**Benjamini-Hochberg** limits the expected share of false finds among those you declare. Sort the p-values, find the largest rank k where `p <= k / m * q`, and accept every one up to that rank. It suits screening many candidates that will be checked again.\n\n### Design it out\nName one primary metric before the test. Treat other metrics as guardrails or as explanation. List the segments you intend to examine. Everything found later is a lead for a new test.\n\n### Peeking\nChecking a running test daily and stopping at the first p below 0.05 is multiple testing over time, and pushes false positives far above 5%. Either fix the sample size, or use a sequential method built for repeated looks.\n\n### Reporting\nSay how many things you examined. A reader cannot judge one striking result without knowing how many dull ones sat beside it.\n\n### Common mistakes\nCorrecting only for the results shown, slicing until something appears, and treating a corrected non-result as proof of no effect.",
  example: { kind: "python",
      code: r`ps = [0.001, 0.012, 0.022, 0.041, 0.30]
m = len(ps)
print('uncorrected ', [p for p in ps if p <= 0.05])
print('bonferroni  ', [p for p in ps if p <= 0.05 / m])
k = max((i for i, p in enumerate(sorted(ps), 1) if p <= i / m * 0.05), default=0)
print('bh          ', sorted(ps)[:k])`,
      output: "uncorrected  [0.001, 0.012, 0.022, 0.041]\nbonferroni   [0.001]\nbh           [0.001, 0.012, 0.022]",
      steps: ["Five metrics were tested and four fall below 0.05 with no correction.", "Bonferroni tightens the threshold to 0.01, leaving only the strongest.", "Benjamini-Hochberg compares the i-th smallest p-value with i/5 of 0.05.", "It keeps three here: stricter than nothing, more forgiving than Bonferroni."] },
  practice: [
    { kind: "choice", prompt: "A test has 1 control and 4 variants, each compared with control. What is the Bonferroni threshold for an overall 0.05?",
      options: ["0.05", "0.0125", "0.0100", "0.2"],
      answer: [1], why: "There are four comparisons, so 0.05 / 4." },
    { kind: "python", prompt: "Write `family_error(m, alpha=0.05)`: the chance of at least one false positive in `m` independent tests of true nulls.",
      starter: r`def family_error(m, alpha=0.05):
    return m * alpha`,
      solution: r`def family_error(m, alpha=0.05):
    return 1 - (1 - alpha) ** m`,
      tests: r`assert abs(family_error(1) - 0.05) < 1e-12
assert abs(family_error(20) - 0.6415140775914581) < 1e-12
assert family_error(100) < 1` },
    { kind: "python", prompt: "`winners(results)` maps segment to p-value and should return segments that pass Bonferroni, counting every segment tested. It divides by the number that already look good. Fix it.", bug: true,
      starter: r`def winners(results):
    hits = [s for s, p in results.items() if p <= 0.05]
    return [s for s in hits if results[s] <= 0.05 / len(hits)]`,
      solution: r`def winners(results):
    return [s for s, p in results.items() if p <= 0.05 / len(results)]`,
      tests: r`r = {'ios': 0.02, 'android': 0.4, 'web': 0.5, 'tablet': 0.6, 'tv': 0.7}
assert winners(r) == []
assert winners({'a': 0.001, 'b': 0.5}) == ['a']` },
  ],
  held: { kind: "choice", prompt: "A team checks 30 segments after a flat test and reports a significant lift in one. What is the right next step?",
      options: ["Treat it as a hypothesis and test that segment in a new experiment", "Ship the change to that one segment only, since its result passed the significance test", "Report the overall test as a win, led by the segment where the effect is strongest", "Run more cuts of the same data to see whether other segments confirm the lift"],
      answer: [0], why: "About 1.5 false positives are expected from 30 true nulls." },
  interview: [
    { q: "You track 12 metrics in an experiment. How do you decide?",
      weak: "Ship if any is significant.",
      strong: "One primary metric decides, named beforehand. A few guardrails can block. The rest help explain, and if I must draw conclusions from them I correct for the number of comparisons.",
      points: ["one primary", "guardrails", "correction"],
      followups: [["Should guardrails be corrected too?", "I keep them sensitive to harm: missing a real harm is the costlier error, so strict correction can be the wrong choice there."], ["The primary is flat but two secondary metrics rose.", "I report it as not successful on the planned measure, and propose a test with one of those as primary if it makes sense."], ["Bonferroni or Benjamini-Hochberg for 500 features?", "Benjamini-Hochberg for screening, then confirm the survivors on fresh data."]] },
    { q: "Why is peeking a multiple testing problem?",
      weak: "It is not; it is the same data.",
      strong: "Each look is another chance to cross the line by luck. The looks are correlated, but stopping at the first crossing still raises the false positive rate well above the nominal level.",
      points: ["repeated chances", "optional stopping"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 3, Multiple Testing; ML Resource book, Benjamini-Hochberg", "date": "24 December 2026"},
});
