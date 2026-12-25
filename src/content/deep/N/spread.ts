import { d, r } from '../../schema';
export default d({
  teach: "Two teams both average three days to deliver. One takes three days almost every time; the other takes one day or ten. Spread is what tells them apart, and customers feel spread more than averages.\n\n### Variance and standard deviation\nTake each value's distance from the mean, square it, and average the squares: that is the **variance**. Its square root is the **standard deviation**, back in the original units. Squaring gives large distances much more weight.\n\nWhen the data is a sample used to estimate a wider population, divide by n minus 1 instead of n. The distances were measured from the sample's own mean, which makes them a little too small on average. Python's `statistics.stdev` uses n minus 1 and `pstdev` uses n. pandas `std` uses n minus 1, while NumPy `std` uses n unless you pass `ddof=1`. Mismatched numbers between two tools often come from this.\n\n### Robust measures\nThe **interquartile range** is the third quartile minus the first: the width of the middle half. A single extreme value barely changes it. The **median absolute deviation** is the median distance from the median, and is robust too.\n\n### Comparing spreads\nA standard deviation of 10 is large for a value near 20 and tiny for one near 10,000. The **coefficient of variation**, standard deviation divided by mean, compares them, for positive measurements.\n\n### Outliers\nA common rule flags points more than 1.5 interquartile ranges beyond the quartiles. It is a prompt to investigate, not permission to delete. The point may be a typo, a unit mistake, a test account, or the fraud you are looking for.\n\n### Common mistakes\nQuoting a mean with no spread, using standard deviation to describe very skewed data, and removing outliers because they are inconvenient. Say how many points you removed and why, and show the result both ways.",
  example: { kind: "python",
      code: r`import statistics as st
a = [3, 3, 3, 3, 3, 3]
b = [1, 1, 2, 3, 4, 7]
for name, v in (('A', a), ('B', b)):
    q1, _, q3 = st.quantiles(v, n=4, method='inclusive')
    print(name, 'mean', st.mean(v), 'sd', round(st.stdev(v), 2), 'iqr', q3 - q1)`,
      output: "A mean 3 sd 0.0 iqr 0.0\nB mean 3 sd 2.28 iqr 2.5",
      steps: ["Both teams have a mean of 3 days.", "Team A never varies, so both measures of spread are zero.", "Team B has a standard deviation above 2, driven partly by the 7.", "Its interquartile range describes only the middle half, so it is less affected by that 7."] },
  practice: [
    { kind: "choice", prompt: "Every delivery takes one extra day after a warehouse move. What changes?",
      options: ["The mean rises; the standard deviation stays the same", "Both the mean and the standard deviation go up by one day", "Only the standard deviation rises", "Neither changes"],
      answer: [0], why: "Adding the same amount to every value moves the centre but not the distances between values." },
    { kind: "python", prompt: "Write `sample_sd(values)` without using `statistics`. Return `None` for fewer than two values.",
      starter: r`def sample_sd(values):
    m = sum(values) / len(values)
    return (sum((x - m) ** 2 for x in values) / len(values)) ** 0.5`,
      solution: r`def sample_sd(values):
    if len(values) < 2:
        return None
    m = sum(values) / len(values)
    return (sum((x - m) ** 2 for x in values) / (len(values) - 1)) ** 0.5`,
      tests: r`assert abs(sample_sd([2, 4, 4, 4, 5, 5, 7, 9]) - 2.13808993529939) < 1e-9
assert sample_sd([3]) is None
assert sample_sd([5, 5]) == 0` },
    { kind: "python", prompt: "This report should say which of two suppliers is steadier relative to its typical lead time. It compares raw standard deviations. Return the name with the smaller coefficient of variation.", bug: true,
      starter: r`import statistics as st
def steadier(suppliers):
    return min(suppliers, key=lambda n: st.stdev(suppliers[n]))`,
      solution: r`import statistics as st
def steadier(suppliers):
    return min(suppliers, key=lambda n: st.stdev(suppliers[n]) / st.mean(suppliers[n]))`,
      tests: r`s = {'fast': [1, 2, 3], 'slow': [28, 30, 32]}
assert steadier(s) == 'slow'
assert steadier({'x': [10, 10, 10], 'y': [9, 10, 11]}) == 'x'` },
  ],
  held: { kind: "python", prompt: "Write `mad(values)`: the median of the absolute distances from the median.",
      starter: r`import statistics as st
def mad(values):
    return st.stdev(values)`,
      solution: r`import statistics as st
def mad(values):
    m = st.median(values)
    return st.median(abs(x - m) for x in values)`,
      tests: r`assert mad([1, 2, 3, 4, 100]) == 1
assert mad([5, 5, 5]) == 0` },
  interview: [
    { q: "Why divide by n minus 1 for a sample variance?",
      weak: "It is the formula.",
      strong: "The deviations are measured from the sample mean, which is by construction the point closest to this sample, so their squares average slightly less than the true variance. Dividing by n minus 1 corrects that bias.",
      points: ["sample mean is fitted to the data", "corrects underestimate"],
      followups: [["Does it matter with a million rows?", "Practically no, the two results differ by about one part in a million."], ["Is the standard deviation then unbiased?", "No, taking the square root reintroduces a small bias, though it rarely matters."]] },
    { q: "A metric has one value 50 times larger than the rest. What do you do?",
      weak: "Delete it as an outlier.",
      strong: "First find out what it is: check the source record, units and whether it is a test or bot. If it is real I keep it, use robust measures, and show results with and without it so the reader sees its effect.",
      points: ["investigate first", "show both"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 1, Estimates of Variability", "date": "24 December 2026"},
});
