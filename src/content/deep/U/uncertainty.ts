import { d, r } from '../../schema';
export default d({
  teach: "Decision makers need to act, and every number they act on is uncertain. Your job is to say how uncertain in a form they can use, neither hiding it nor drowning them in it.\n\n### Sources of doubt\n- **Sampling**: a different sample would give a different figure. Intervals describe this.\n- **Data quality**: missing, late or wrongly logged records.\n- **Assumptions**: the model or forecast supposes things will continue.\n- **Definition**: another reasonable definition gives another number.\nIntervals cover only the first. Name the others in words.\n\n### How to say it\nGive the best estimate, a plausible range, and what the decision should be across that range. \"About 2% lift, somewhere between a small loss and a 5% gain. Because the change is cheap to reverse, I would ship and watch refunds.\"\n\nUse natural frequencies: \"about 3 in 100\" reads better than \"0.03 probability\". Avoid words like \"likely\" without saying roughly how likely. Round to the precision you actually have: \"about 4 lakh\", not 4,03,218.\n\n### When asked for one number\nGive it, then one sentence on the range and what would move it. Refusing to commit is not rigour.\n\n### Show it\nError bars or a shaded band on forecasts, and provisional figures marked as such.\n\nSeparate what you measured from what you assumed. Readers can accept an assumption they can see and will lose trust in one they find later.\n\n### Revisions\nSay in advance when a number will be updated, and explain changes.\n\n### Common mistakes\nBurying the caveat on the last page, listing every possible flaw with no sense of size, and giving decimals that imply false precision.",
  example: { kind: "python",
      code: r`import random
random.seed(5)
monthly = [102, 98, 110, 105, 115, 108, 120, 112]
growth = [b / a - 1 for a, b in zip(monthly, monthly[1:])]
sims = []
for _ in range(10_000):
    value = monthly[-1]
    for _ in range(3):
        value *= 1 + random.choice(growth)
    sims.append(value)
sims.sort()
print('likely', round(sims[5000]))
print('range ', round(sims[1000]), 'to', round(sims[9000]))`,
      output: "likely 113\nrange  95 to 134",
      steps: ["The history shows month-to-month growth that varies a lot.", "Each run draws three past growth rates to imagine the next quarter.", "The middle run gives the estimate to quote.", "The 10th and 90th percentiles give a range that covers most runs; it assumes the future resembles these months."] },
  practice: [
    { kind: "choice", prompt: "A test gives +2% with a 95% interval from -1% to +5%. The clearest summary is:",
      options: ["Best estimate +2%, but a small loss or a 5% gain are both consistent with the data", "The lift is exactly 2%", "It failed, there is no effect", "There is a 95% chance that the true lift is exactly the 2% that was measured"],
      answer: [0], why: "It gives the estimate and the range without overclaiming." },
    { kind: "python", prompt: "Write `say(n)`: round a positive number to 2 significant figures.",
      starter: r`def say(n):
    return round(n)`,
      solution: r`import math
def say(n):
    return round(n, -int(math.floor(math.log10(n))) + 1)`,
      tests: r`assert say(403218) == 400000
assert say(1536) == 1500
assert say(0.04731) == 0.047` },
    { kind: "choice", prompt: "A director asks for next quarter revenue as one number. What do you do?",
      options: ["Give the central estimate, the range and the main thing that would change it", "Refuse, because any forecast is uncertain and a single number would mislead", "Give the highest case", "Give six decimals to show care"],
      answer: [0], why: "They can plan with a number and still know the risk." },
  ],
  held: { kind: "python", prompt: "Write `verdict(low, high)` for a change where positive is good: \"likely good\", \"likely bad\" or \"unclear\".",
      starter: r`def verdict(low, high):
    return 'likely good' if high > 0 else 'likely bad'`,
      solution: r`def verdict(low, high):
    if low > 0:
        return 'likely good'
    if high < 0:
        return 'likely bad'
    return 'unclear'`,
      tests: r`assert verdict(1, 3) == 'likely good'
assert verdict(-3, -1) == 'likely bad'
assert verdict(-1, 5) == 'unclear'` },
  interview: [
    { q: "How do you explain a confidence interval to a non-technical person?",
      weak: "There is a 95% chance the answer is inside.",
      strong: "We measured a sample, so our figure has some wobble. The range shows the values that fit what we saw. If the decision is the same anywhere in the range, we can act; if not, we need more data.",
      points: ["sample wobble", "link to the decision"],
      followups: [["They want to know the chance it is above zero.", "A standard interval does not give that directly; a Bayesian analysis can, with stated assumptions."], ["The interval is very wide.", "Say what we cannot tell yet and what it would take to narrow it."], ["What does it not include?", "Errors in the data, a biased sample or a change in conditions."]] },
    { q: "A stakeholder says uncertainty makes your analysis useless. Response?",
      weak: "Statistics is always uncertain.",
      strong: "The range still rules things out. I show which decisions are safe across the whole range and which depend on where we fall in it.",
      points: ["range still informs", "decision robustness"] },
  ],
  checked: {"source": "UK Government Analysis Function: Communicating quality, uncertainty and change", "url": "https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/", "date": "24 December 2026"},
});
