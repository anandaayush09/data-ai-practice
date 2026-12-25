import { d, r } from '../../schema';
export default d({
  teach: "Most business numbers breathe: by hour, weekday, month and festival. Judging a change without that pattern leads to celebrating December and panicking in January.\n\n### The parts of a series\nA **trend** is the long direction. **Seasonality** repeats on a fixed period, such as every week or year. **Calendar effects** are holidays, paydays and festivals, some of which move between months from year to year. The rest is **noise** and one-off events.\n\n### Fair comparisons\n- **Year on year**: same month last year. It removes yearly season, but carries whatever was odd a year ago.\n- **Week on week, same weekday**: good for short-term changes.\n- **Rolling 7 or 28 days**: smooths weekday effects. A window of 30 days holds a varying number of weekends.\n- **Per working day** when months differ in length.\n- **Festival-aligned**: compare the Diwali week with last Diwali week, not the same dates.\n\n### Seasonal adjustment\nMethods such as a moving average or STL separate the pattern so the remaining movement is visible. They need several cycles of history and can revise past values when new data arrives. Say which figures are adjusted.\n\n### Incomplete periods\nA month half over is not comparable with a full one. Compare the same number of days.\n\n### Growth rates\nYear-on-year growth can fall only because last year was unusually high. That is a **base effect**, and worth saying before someone else raises it.\n\n### Common mistakes\nComparing with the previous month alone, extrapolating one good week, and forgetting that a promotion last year sits in this year's comparison.",
  example: { kind: "python",
      code: r`import statistics as st
daily = [50, 52, 55, 53, 60, 90, 95] * 3 + [55, 58, 60, 59, 66, 99, 104]
print('Mon vs previous Sun', daily[-7] - daily[-8])
print('Mon vs previous Mon', daily[-7] - daily[-14])
print('last 7 days vs 7 before', sum(daily[-7:]), 'vs', sum(daily[-14:-7]))
smooth = [round(st.mean(daily[i - 6:i + 1])) for i in range(6, len(daily), 7)]
print('weekly averages', smooth)`,
      output: "Mon vs previous Sun -40\nMon vs previous Mon 5\nlast 7 days vs 7 before 501 vs 455\nweekly averages [65, 65, 65, 72]",
      steps: ["Each week has quiet weekdays and busy weekends; the last week is about 10% higher.", "Comparing Monday with the Sunday before shows a large fall that is only the weekday pattern.", "Comparing with the Monday before shows a rise.", "Seven-day totals and averages reveal the real step in the last week."] },
  practice: [
    { kind: "choice", prompt: "December sales are 30% below November. What do you check first?",
      options: ["How December compared with November in previous years", "Whether December has fewer letters", "Which salesperson left", "Only the December total for the company as a whole"],
      answer: [0], why: "The fall may be the usual pattern." },
    { kind: "sql", prompt: "Return `month, yoy_pct` for 2026: growth against the same month of 2025, one decimal, ordered by month.", setup: r`CREATE TABLE s(year int, month int, sales numeric); INSERT INTO s VALUES (2025,1,100),(2025,2,200),(2025,3,150),(2026,1,110),(2026,2,190),(2026,3,180);`, ordered: true,
      starter: r`SELECT month, sales AS yoy_pct FROM s WHERE year = 2026 ORDER BY month`,
      solution: r`SELECT c.month, round(100.0 * (c.sales - p.sales) / p.sales, 1) AS yoy_pct FROM s c JOIN s p ON p.month = c.month AND p.year = c.year - 1 WHERE c.year = 2026 ORDER BY c.month` },
    { kind: "python", prompt: "`mtd_growth(this_month, last_month)` gets daily values; this month is not finished. It compares against the whole of last month. Fix it to compare the same number of days.", bug: true,
      starter: r`def mtd_growth(this_month, last_month):
    return sum(this_month) / sum(last_month) - 1`,
      solution: r`def mtd_growth(this_month, last_month):
    return sum(this_month) / sum(last_month[:len(this_month)]) - 1`,
      tests: r`assert abs(mtd_growth([11, 11], [10, 10, 10, 10]) - 0.1) < 1e-12` },
  ],
  held: { kind: "python", prompt: "Write `rolling7(values)`: the mean of each 7 consecutive values, as a list.",
      starter: r`def rolling7(values):
    return values`,
      solution: r`def rolling7(values):
    return [sum(values[i:i + 7]) / 7 for i in range(len(values) - 6)]`,
      tests: r`assert rolling7([1, 2, 3, 4, 5, 6, 7, 8]) == [4, 5]
assert rolling7([1, 2]) == []` },
  interview: [
    { q: "How would you tell a real drop from a seasonal one?",
      weak: "Compare with last month.",
      strong: "Look at the same period in earlier years and weeks, align moving holidays, and see whether this value falls outside the usual range for that point in the cycle. With enough history, decompose the series and inspect the remainder.",
      points: ["same period earlier", "usual range", "calendar alignment"],
      followups: [["You have only eight months of data.", "Yearly season cannot be estimated. I use weekly patterns, comparable markets and domain knowledge, and state that."], ["Year on year is down but month on month is up.", "Both can be true; check whether last year had a one-off high and show the longer chart."], ["What is a base effect?", "A growth rate moved by an unusual value in the comparison period rather than by this period."]] },
    { q: "Why use a 28-day window rather than a month?",
      weak: "Months are too long.",
      strong: "It always contains four of each weekday, so windows are comparable, which calendar months are not.",
      points: ["equal weekdays", "comparability"] },
  ],
  checked: {"source": "Practical Time Series Analysis (Nielsen), chapters 2 and 3", "date": "24 December 2026"},
});
