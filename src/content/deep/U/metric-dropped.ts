import { d, r } from '../../schema';
export default d({
  teach: "\"Sales are down 10%\" is the most common case question. Interviewers look for order: rule out the cheap explanations before offering clever ones.\n\n### 1. Is it real?\nCheck the pipeline: late or missing data, a changed definition, broken tracking, duplicates removed. Compare with a second source such as payments.\n\n### 2. Is it unusual?\nCompare with the same weekday, the same period last year, holidays and moving festivals. Plot a longer history and see the normal range.\n\n### 3. Split the metric\nWrite it as parts. Orders = visitors x conversion. Revenue = orders x average order value. Finding which part moved cuts the search enormously.\n\n### 4. Cut by segment\nDevice, app version, region, channel, new or returning, product category. A drop in one segment points to a cause; an even drop suggests something global such as price, a competitor or season. Watch for mix: the total can fall because a low-converting segment grew.\n\n### 5. Line up events\nReleases, price changes, campaigns ending, stock outages, payment provider problems. Sudden steps suggest a change on a date; slow slides suggest market or product decay.\n\nSay out loud how you would check each step, with the table or log you would open. That shows the interviewer a method, not a list of guesses.\n\n### 6. Test and report\nState the most likely cause, the evidence for and against, how much of the drop it explains, what you would do now and what you still need to check.\n\n### Common mistakes\nGuessing a cause in the first minute, cutting by every column at once, and reporting correlation in dates as proof.",
  example: { kind: "sql", setup: r`CREATE TABLE w(week text, platform text, visitors int, orders int); INSERT INTO w VALUES ('1','android',1000,100),('1','ios',800,80),('2','android',1010,61),('2','ios',790,79);`,
      code: r`SELECT platform,
       sum(visitors) FILTER (WHERE week = '1') AS visitors_w1,
       sum(visitors) FILTER (WHERE week = '2') AS visitors_w2,
       round(100.0 * sum(orders) FILTER (WHERE week = '1') / sum(visitors) FILTER (WHERE week = '1'), 1) AS conv_w1,
       round(100.0 * sum(orders) FILTER (WHERE week = '2') / sum(visitors) FILTER (WHERE week = '2'), 1) AS conv_w2
FROM w GROUP BY platform ORDER BY platform;`,
      output: "platform | visitors_w1 | visitors_w2 | conv_w1 | conv_w2\nandroid | 1000 | 1010 | 10 | 6\nios | 800 | 790 | 10 | 10",
      steps: ["Orders fell from 180 to 140 across the two weeks.", "Visitors barely moved on either platform, so traffic is not the cause.", "Conversion held on iOS and collapsed on Android.", "The next step is to look for what changed on Android that week, such as a release."] },
  practice: [
    { kind: "choice", prompt: "The first thing to check when a dashboard shows a 40% drop overnight is:",
      options: ["Whether the data loaded completely and the definition is unchanged", "Competitor prices", "The marketing plan", "Customer sentiment on social media over the last few days or so"],
      answer: [0], why: "Sudden huge drops are very often pipeline problems, and this check is cheap." },
    { kind: "python", prompt: "Write `contribution(before, after)`: each is a dict of segment to orders. Return segments with their change, largest fall first.",
      starter: r`def contribution(before, after):
    return []`,
      solution: r`def contribution(before, after):
    keys = set(before) | set(after)
    return sorted(((k, after.get(k, 0) - before.get(k, 0)) for k in keys), key=lambda x: (x[1], x[0]))`,
      tests: r`assert contribution({'a': 100, 'b': 50}, {'a': 60, 'b': 55, 'c': 5}) == [('a', -40), ('b', 5), ('c', 5)]` },
    { kind: "python", prompt: "`rate_and_mix(before, after)` splits a change in overall conversion. Each is a dict `segment: (visitors, orders)`. The mix effect uses the old rates with the new shares; the rate effect is the rest. The code uses the old shares for both. Fix it and return `(mix, rate)`.", bug: true,
      starter: r`def overall(d):
    return sum(o for v, o in d.values()) / sum(v for v, o in d.values())

def rate_and_mix(before, after):
    mix = 0.0
    return mix, overall(after) - overall(before) - mix`,
      solution: r`def overall(d):
    return sum(o for v, o in d.values()) / sum(v for v, o in d.values())

def rate_and_mix(before, after):
    total = sum(v for v, o in after.values())
    expected = sum(after[s][0] / total * before[s][1] / before[s][0] for s in after)
    mix = expected - overall(before)
    return mix, overall(after) - overall(before) - mix`,
      tests: r`b = {'web': (500, 50), 'app': (500, 10)}
a = {'web': (200, 20), 'app': (800, 16)}
mix, rate = rate_and_mix(b, a)
assert abs(mix - (-0.024)) < 1e-12
assert abs(rate) < 1e-12` },
  ],
  held: { kind: "sql", prompt: "Return `week, orders, conversion` (percent, 1 decimal) across platforms, ordered by week.", setup: r`CREATE TABLE w(week text, platform text, visitors int, orders int); INSERT INTO w VALUES ('1','android',600,60),('1','ios',400,60),('2','android',900,45),('2','ios',300,45);`, ordered: true,
      starter: r`SELECT week, sum(orders) AS orders FROM w GROUP BY week ORDER BY week`,
      solution: r`SELECT week, sum(orders) AS orders, round(100.0 * sum(orders) / sum(visitors), 1) AS conversion FROM w GROUP BY week ORDER BY week` },
  interview: [
    { q: "Sales dropped 10% last month. How would you investigate?",
      weak: "I would check marketing spend and competitors.",
      strong: "First confirm the number and the definition, and compare with season and calendar. Then split into visitors, conversion and order value, cut the part that moved by segment, line it up with releases and price or stock changes, and report the likely cause with the share of the drop it explains.",
      points: ["verify first", "decompose then segment", "quantify"],
      followups: [["Every segment fell by the same amount.", "Then look for something shared: season, a price change, a payment or checkout failure, or the data itself."], ["Conversion is flat but visitors fell.", "Split traffic by channel; check campaigns, search ranking and tracking on landing pages."], ["You cannot find a cause in a day.", "Report what is ruled out, the current best explanation with its uncertainty, and the next check."]] },
    { q: "How can a total fall while every segment improves?",
      weak: "It cannot.",
      strong: "If the mix shifts towards segments with lower rates, the weighted total falls even though each rate rose. I separate the mix effect from the rate effect.",
      points: ["mix shift", "weighted average"] },
  ],
  checked: {"source": "Google SRE book: Effective Troubleshooting", "url": "https://sre.google/sre-book/effective-troubleshooting/", "date": "24 December 2026"},
});
