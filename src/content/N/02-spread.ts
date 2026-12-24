import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Spread: variance, standard deviation and IQR",
  depth: "working",
  understand: {
    what: "Variance is the average squared distance from the mean; standard deviation is its square root. The interquartile range (IQR) is the width of the middle half of the data.",
    why: "Two sets with the same average can behave completely differently. Spread is what makes a difference believable or not.",
    how: "The sample formula divides by n minus 1 because the mean was estimated from the same data. NumPy divides by n unless you pass `ddof=1`; pandas uses n minus 1.",
    when: "Standard deviation for roughly symmetric data, IQR for skewed data and outlier rules.",
    misleads: "An outlier is not automatically an error. Removing it may remove the fraud or the outage you were looking for.",
    code: r`import statistics as st
a = [48, 50, 52]
b = [10, 50, 90]
print(st.mean(a), st.mean(b))    # 50 50
print(st.stdev(a), st.stdev(b))  # 2.0 40.0`,
  },
  practice: [{ kind: "python", prompt: "Write `outliers(values)` returning the values more than 1.5 × IQR below Q1 or above Q3. Use `statistics.quantiles(values, n=4, method=\"inclusive\")`.",
    starter: r`import statistics

def outliers(values):
    return []`,
    solution: r`import statistics

def outliers(values):
    q1, _, q3 = statistics.quantiles(values, n=4, method="inclusive")
    reach = 1.5 * (q3 - q1)
    return [v for v in values if v < q1 - reach or v > q3 + reach]`,
    tests: r`assert outliers([10, 12, 11, 13, 12, 11, 95]) == [95]
assert outliers([1, 2, 3, 4, 5]) == []
assert outliers([-50, 10, 11, 11, 12, 12]) == [-50]` }],
  interview: [{ q: "Explain standard deviation to a non-technical manager.", weak: "It is the square root of the variance.",
    strong: "It is the typical distance of a value from the average. If average delivery is 3 days with a standard deviation of half a day, most orders arrive close to 3 days. With a standard deviation of 4 days, the same average hides many very late orders.",
    points: ["plain words", "a concrete example", "why it changes a decision"] }],
  apply: [["Logistics and manufacturing", "Variation in part size decides whether a line is in control."], ["Banking and fraud", "Amounts far outside an account's usual range are reviewed."], ["Healthcare", "Spread of waiting times, not just the average."]],
  cards: [["Why divide by n minus 1 for a sample?", "The sample mean makes the distances slightly too small."], ["What is the IQR rule for outliers?", "Beyond 1.5 × IQR below Q1 or above Q3."]],
  more: "Practical Statistics for Data Scientists, chapter 1.",
});
