import { c, r } from '../schema';
export default c({
  title: "A metric dropped",
  depth: "working",
  understand: {
    what: "A structured way to explain a fall: is it real, where is it, when did it start, and what changed then.",
    why: "It is the most asked analyst case, and a real weekly job.",
    how: "Check the data and definition first. Then split the metric into parts (orders = visitors × conversion), cut by segment, find the start date, and match it with releases, prices, campaigns, seasons and outages.",
    when: "Any unexpected movement.",
    alternatives: "Automated anomaly alerts find it; they do not explain it.",
    misleads: "A tracking change can look like a behaviour change. A shift in mix can lower the overall rate while every segment holds steady.",
    code: r`orders = visitors * conversion      -- which factor moved?
revenue = orders * average_order_value`,
  },
  practice: [
    { kind: "sql", prompt: "Orders fell. Return `week, visitors, orders, conversion` (percentage, 1 decimal) to see which factor moved.",
      setup: "CREATE TABLE weekly(week int, platform text, visitors int, orders int); INSERT INTO weekly VALUES (1,'web',1000,50),(1,'app',1000,100),(2,'web',1020,51),(2,'app',980,49);", ordered: true,
      starter: "SELECT week, visitors, orders, 0 AS conversion FROM weekly ORDER BY week",
      solution: "SELECT week, SUM(visitors) AS visitors, SUM(orders) AS orders, ROUND(100.0 * SUM(orders) / SUM(visitors), 1) AS conversion FROM weekly GROUP BY week ORDER BY week" },
    { kind: "case", prompt: "Daily active users fell 15% this week. Work it through.", steps: [
      { ask: "What do you rule out first?", model: "Data problems: missing loads, a changed definition or tracking, a holiday comparison. Check another independent source such as server logs." },
      { ask: "It is real. How do you localise it?", model: "By platform, version, country, new against returning, and acquisition channel; and by hour or day to find the start." },
      { ask: "It is only Android, only since Tuesday. What next and what do you report?", model: "Check Tuesday's release and crash rate. Report the size, who is affected, the likely cause with evidence, what is still unknown, and the action: roll back or patch." },
    ] },
  ],
  interview: [{ q: "Sales dropped 10% last month. How would you investigate?", weak: "I would look at all the dashboards and see what is down.",
    strong: "Confirm the number and compare like with like, including season. Break sales into traffic, conversion and order value, then segment the factor that moved, date the change and test causes against it. I finish with size, cause, confidence and the decision.",
    points: ["verify first", "decompose", "segment and date", "recommendation"] }],
  apply: [["E-commerce", "A fall in checkout conversion."], ["Travel", "Fewer searches from one city."], ["Developer tools", "A drop in weekly builds."]],
  cards: [["First check for any drop?", "Is the data and definition unchanged?"], ["How can every segment be flat while the total falls?", "The mix moved towards weaker segments."]],
  more: "Your Data Analyst guide: business cases.",
});
