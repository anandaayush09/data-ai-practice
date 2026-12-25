import { d, r } from '../../schema';
export default d({
  teach: "An A/B test is a fair comparison: two groups that differ only in what you changed. Nearly every failed test failed in the design, before any data arrived.\n\n### Write it down first\n- **Hypothesis**: what changes, for whom, and why you expect it.\n- **Unit of randomisation**: usually the user. Sessions or page views let one person see both versions.\n- **Population**: only those who can actually meet the change. Including others dilutes the effect.\n- **Primary metric**, one, and a few **guardrails**.\n- **Sample size and duration**.\n- **Decision rule**: what result leads to ship, drop or retest.\n\n### Assigning\nHash the user id together with the experiment name and use the result to pick a group. The same person always gets the same version, and different experiments split independently. Do not use something tied to behaviour, such as sign-up date.\n\nCount a user from the moment they **reach** the change, the same way in both groups. That is called triggering.\n\n### When users affect each other\nMarketplaces, delivery fleets and social products break the assumption that one user's version does not touch another's. Then randomise by city, time block or cluster, and accept less power.\n\n### Before reading results\nRun a check that the group sizes match the plan, and that both groups looked alike before the test. An A/A test, two identical versions, shows whether the machinery itself produces false differences.\n\n### Common mistakes\nAnalysing at a finer unit than you randomised, changing the design midway, stopping on a good day, and testing a change too small to matter.",
  example: { kind: "python",
      code: r`import hashlib
def assign(user_id, experiment):
    h = hashlib.sha256(f'{experiment}:{user_id}'.encode()).hexdigest()
    return 'treatment' if int(h[:8], 16) % 100 < 50 else 'control'
print([assign(u, 'checkout')[0] for u in range(1, 9)])
print([assign(u, 'search')[0] for u in range(1, 9)])
share = sum(assign(u, 'checkout') == 'treatment' for u in range(10_000)) / 10_000
print(round(share, 3), assign(7, 'checkout') == assign(7, 'checkout'))`,
      output: "['c', 'c', 'c', 't', 't', 't', 't', 't']\n['t', 't', 't', 'c', 't', 'c', 'c', 't']\n0.503 True",
      steps: ["The hash of experiment name plus user id gives a number that looks random but never changes.", "The first two lines show that the same users are split differently by another experiment.", "Over 10,000 users the split is close to one half.", "Asking twice gives the same answer, so a returning user sees one version."] },
  practice: [
    { kind: "choice", prompt: "A test changes the payment page. Who should be in the analysis?",
      options: ["Users who reached the payment page, counted the same way in both groups", "All visitors to the site", "Only users who completed payment", "Only users who saw the new page, compared with everyone else on the site"],
      answer: [0], why: "Others cannot be affected and only add noise. Filtering on completion would compare groups after the effect." },
    { kind: "python", prompt: "Write `bucket(user_id, experiment, shares)` where `shares` is a list of `(name, percent)` adding to 100. Use the SHA-256 of `\"experiment:user_id\"`, first 8 hex digits, modulo 100.",
      starter: r`def bucket(user_id, experiment, shares):
    return shares[0][0]`,
      solution: r`import hashlib
def bucket(user_id, experiment, shares):
    n = int(hashlib.sha256(f'{experiment}:{user_id}'.encode()).hexdigest()[:8], 16) % 100
    upto = 0
    for name, percent in shares:
        upto += percent
        if n < upto:
            return name`,
      tests: r`s = [('a', 90), ('b', 10)]
got = [bucket(u, 'x', s) for u in range(5000)]
assert 0.07 < got.count('b') / 5000 < 0.13
assert got == [bucket(u, 'x', s) for u in range(5000)]
assert got != [bucket(u, 'y', s) for u in range(5000)]` },
    { kind: "choice", prompt: "A test randomised users but reports 2 million page views as the sample size, with a tiny p-value. What is wrong?",
      options: ["Page views from one user are related, so the uncertainty is understated; analyse per user or cluster the errors", "Two million page views is too small a sample to support a p-value that tiny, so the test needs to run for longer", "Page views cannot be counted", "Nothing is wrong"],
      answer: [0], why: "The number of independent units is the number of users randomised." },
  ],
  held: { kind: "choice", prompt: "A delivery app tests new driver pay by randomly assigning drivers in one city. The main risk is:",
      options: ["Treated and control drivers compete for the same orders, so one group affects the other", "Drivers can tell which group they are in, so the test cannot be blind and the result is void", "One city holds too few drivers for averages to be normal, so no test of the means is valid", "Pay is a continuous amount, so it cannot be split cleanly into a treatment and a control"],
      answer: [0], why: "Interference breaks the comparison. Randomise by city or time block." },
  interview: [
    { q: "Design an A/B test for a new checkout button.",
      weak: "Show half the users the new button and compare sales after a week.",
      strong: "Hypothesis first: the clearer button raises checkout completion. Randomise users who reach checkout, primary metric completion per user, guardrails revenue per user, errors and refunds. Size it from the baseline and smallest lift worth shipping, run whole weeks, check the split, then decide by the rule written beforehand.",
      points: ["hypothesis and unit", "primary and guardrails", "size and rule up front"],
      followups: [["Completion rises but revenue per user falls.", "The guardrail has failed. I look for why, such as fewer add-ons, and do not ship without a decision from the owner on that trade."], ["How do you handle returning users on several devices?", "Assign by account where signed in; note that anonymous devices can see both and will blur the effect."], ["Would you run an A/A first?", "On a new platform yes, to confirm the split and that false positives occur at the expected rate."]] },
    { q: "When would you not run an A/B test?",
      weak: "Tests are always better.",
      strong: "When traffic is too low to detect a useful effect, when the change must go to everyone for legal or safety reasons, when users interfere strongly, or when the decision would be the same whatever the result.",
      points: ["power and ethics", "no decision depends on it"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 3, A/B Testing", "date": "24 December 2026"},
});
