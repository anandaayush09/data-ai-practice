import { d, r } from '../../schema';
export default d({
  teach: "You planned a 50/50 split and got 10,000 against 9,400. Before reading any metric, stop: the groups may not be comparable.\n\n### What it is\nA **sample ratio mismatch** is a difference between planned and observed group sizes too large to be chance. It means users were lost or added unevenly, and those users are rarely a random handful.\n\n### Testing for it\nUse a chi-square goodness-of-fit test on the counts. For two groups the statistic is the sum of `(observed - expected)**2 / expected`, with one degree of freedom. Use a strict threshold: many teams use 0.001, some tools 0.01. A false alarm costs an investigation, so you do not want one every week.\n\nWith large traffic a split of 50.6 to 49.4 can be far beyond chance. Judge by the test, not by eye.\n\n### Common causes\n- The new version crashes or loads slowly, so some users are never logged.\n- A redirect is used for one group only.\n- Bot filtering removes more from one group.\n- Assignment and exposure are logged at different moments.\n- A group started later, or caching served one version.\n\n### Finding it\nBreak the split down by day, platform, browser, country and new against returning users. The segment where it appears points to the cause. Compare counts at assignment with counts at analysis to find where users vanish.\n\n### After fixing\nRestart the test. Reweighting or trimming the bigger group does not restore the missing people.\n\n### Common mistakes\nIgnoring it because the metric looks good, and testing many segments without noting that the overall check is the one that matters.",
  example: { kind: "python",
      code: r`from math import erfc, sqrt
def srm_p(a, b, share_a=0.5):
    n = a + b
    ea, eb = n * share_a, n * (1 - share_a)
    chi = (a - ea) ** 2 / ea + (b - eb) ** 2 / eb
    return erfc(sqrt(chi / 2))
for a, b in ((10_000, 9_900), (10_000, 9_400), (506_000, 494_000)):
    print(a, b, f'{a / (a + b):.3f}', f'p = {srm_p(a, b):.2g}')`,
      output: "10000 9900 0.503 p = 0.48\n10000 9400 0.515 p = 1.6e-05\n506000 494000 0.506 p = 3.6e-33",
      steps: ["The first split is 50.3 to 49.7: chance explains it easily.", "The second, 51.5 to 48.5, has a p-value far below 0.001, so something is wrong.", "The third looks close to even but on a million users is impossible by chance.", "The last column, not the percentage, decides."] },
  practice: [
    { kind: "choice", prompt: "A test shows an SRM and a significant lift. What should you report?",
      options: ["The result cannot be trusted until the cause is found and fixed", "The lift, with a footnote", "The lift after dropping extra users from the larger group at random", "The lift for the smaller group only"],
      answer: [0], why: "The missing users may be exactly those who would have changed the result." },
    { kind: "python", prompt: "Write `chi_square(observed, shares)`: the goodness-of-fit statistic for any number of groups.",
      starter: r`def chi_square(observed, shares):
    return 0`,
      solution: r`def chi_square(observed, shares):
    n = sum(observed)
    return sum((o - n * s) ** 2 / (n * s) for o, s in zip(observed, shares))`,
      tests: r`assert chi_square([50, 50], [0.5, 0.5]) == 0
assert abs(chi_square([60, 40], [0.5, 0.5]) - 4) < 1e-12
assert abs(chi_square([90, 10], [0.8, 0.2]) - 6.25) < 1e-12
assert abs(chi_square([30, 30, 40], [1/3, 1/3, 1/3]) - 2) < 1e-9` },
    { kind: "sql", prompt: "Each row is one assigned user. The query should count assigned users and users who have a logged page load, per group. It only counts loaded users, hiding the loss. Return `variant, assigned, loaded` ordered by variant.", setup: r`CREATE TABLE assigned(user_id int, variant text); CREATE TABLE loads(user_id int); INSERT INTO assigned VALUES (1,'A'),(2,'A'),(3,'A'),(4,'B'),(5,'B'),(6,'B'); INSERT INTO loads VALUES (1),(2),(3),(3),(4);`, ordered: true, bug: true,
      starter: r`SELECT variant, count(*) AS assigned, count(*) AS loaded
FROM assigned JOIN loads USING (user_id)
GROUP BY variant ORDER BY variant`,
      solution: r`SELECT variant,
       count(DISTINCT a.user_id) AS assigned,
       count(DISTINCT l.user_id) AS loaded
FROM assigned a LEFT JOIN loads l USING (user_id)
GROUP BY variant ORDER BY variant` },
  ],
  held: { kind: "choice", prompt: "An SRM appears only for one old browser. The most likely cause is:",
      options: ["The new version fails on that browser, so those users are not logged", "Users of that browser prefer the old version and switch back to it", "The random assignment works differently on browsers of that age", "The browser is rare, so its ratio differs from the plan by chance"],
      answer: [0], why: "A segment-specific mismatch points to a technical failure in one version." },
  interview: [
    { q: "Your 50/50 test has 10,000 in control and 9,400 in treatment. What now?",
      weak: "The difference is small, so continue.",
      strong: "Test the split: this gives a p-value around 0.00001, so it is a sample ratio mismatch. I do not read the metrics. I break it down by day and platform, compare assignment with exposure logs, fix the cause and rerun.",
      points: ["chi-square check", "do not read results", "find the cause"],
      followups: [["Where do users usually get lost?", "Between assignment and the event that puts them in the analysis: slow pages, redirects, crashes, filters."], ["Could it be bots?", "Yes, if the change affects how bots are detected or how they behave; check the filter rate per group."], ["Why not just sample the bigger group down?", "Random removal does not bring back the particular users who are missing."]] },
    { q: "Why use 0.001 and not 0.05 for this check?",
      weak: "Because 0.001 is more accurate.",
      strong: "The check runs on every experiment, so a loose threshold would raise frequent false alarms. Real mismatches usually give very small p-values anyway.",
      points: ["run very often", "true ones are extreme"] },
  ],
  checked: {"source": "SRM Checker FAQ (Lukas Vermeer)", "url": "https://www.lukasvermeer.nl/srm/docs/faq/", "date": "24 December 2026"},
});
