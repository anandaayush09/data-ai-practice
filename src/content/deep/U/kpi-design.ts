import { d, r } from '../../schema';
export default d({
  teach: "A key performance indicator is a number a team agrees to act on. If no decision would change when it moves, it is a statistic, not a KPI.\n\n### Work down from the goal\nState the goal in plain words, such as \"customers get their food hot and on time\". Choose **one main measure** that moves when the goal is met. Add the few **drivers** that the team can actually influence, and a **guardrail** that exposes gaming.\n\nAn example tree: revenue = buyers x orders per buyer x average order value. Each branch has an owner and its own levers.\n\n### Test a candidate\n- Can the team move it in weeks?\n- Is it hard to inflate without doing good?\n- Is it understood without a manual?\n- Can it be measured now, reliably?\n- Does it lead the outcome or only report it after the fact?\n\nA **leading** indicator, such as first-week activation, warns early. A **lagging** one, such as yearly retention, confirms. You usually need one of each.\n\n### Define it fully\nNumerator, denominator, window, time zone, exclusions, source, refresh and owner. Then set a baseline and a target with a date. Without a baseline, \"improve by 10%\" means nothing.\n\n### Think about gaming\nAsk what the laziest way to raise the number is. Calls per hour rises when agents hang up early, so pair it with repeat calls. Ratios can improve by shrinking the denominator.\n\n### Common mistakes\nVanity totals that only ever rise, such as registered users; ten KPIs, so none matters; and averages where a percentile shows what customers suffer.",
  example: { kind: "sql", setup: r`CREATE TABLE d(order_id int, promised_min int, actual_min int, rating int); INSERT INTO d VALUES (1,30,28,5),(2,30,31,4),(3,30,55,1),(4,45,40,5),(5,30,29,NULL),(6,30,70,2);`,
      code: r`SELECT count(*) AS orders,
       round(100.0 * count(*) FILTER (WHERE actual_min <= promised_min) / count(*), 1) AS on_time_pct,
       percentile_cont(0.9) WITHIN GROUP (ORDER BY actual_min - promised_min) AS p90_late_min,
       count(rating) AS rated,
       round(avg(rating), 2) AS avg_rating
FROM d;`,
      output: "orders | on_time_pct | p90_late_min | rated | avg_rating\n6 | 50 | 32.5 | 5 | 3.4",
      steps: ["The main measure is the share delivered by the promised time.", "The 90th percentile of lateness shows how bad the worst cases are, which the share alone hides.", "The count of ratings sits beside the average, because not everyone rates.", "Padding the promised time would raise the main measure, so promised time needs watching too."] },
  practice: [
    { kind: "choice", prompt: "Which is a vanity metric for a learning app?",
      options: ["Total registrations since launch", "Share of new users finishing a lesson in week one", "Weekly returning learners", "Lessons completed per active learner"],
      answer: [0], why: "It only rises and says nothing about whether anyone learns or returns." },
    { kind: "sql", prompt: "A support team wants `first_contact_resolution`: the percentage of tickets with no second contact within 7 days of the first. Return one value with one decimal.", setup: r`CREATE TABLE contacts(ticket int, at date); INSERT INTO contacts VALUES (1,'2026-03-01'),(1,'2026-03-03'),(2,'2026-03-01'),(3,'2026-03-02'),(3,'2026-03-20'),(4,'2026-03-05');`,
      starter: r`SELECT count(DISTINCT ticket) AS first_contact_resolution FROM contacts`,
      solution: r`WITH t AS (
  SELECT ticket, min(at) AS first_at FROM contacts GROUP BY ticket)
SELECT round(100.0 * count(*) FILTER (WHERE NOT EXISTS (
         SELECT 1 FROM contacts c WHERE c.ticket = t.ticket AND c.at > t.first_at AND c.at <= t.first_at + 7)) / count(*), 1) AS first_contact_resolution
FROM t` },
    { kind: "choice", prompt: "A call centre rewards short average handle time. Calls get shorter and repeat calls rise. What is the fix?",
      options: ["Judge handle time together with repeat contact within 7 days", "Reward even shorter calls", "Stop measuring repeat calls, since they are not the agent's job", "Report the median handle time only"],
      answer: [0], why: "The measure was gamed; a paired guardrail exposes it." },
  ],
  held: { kind: "sheet", prompt: "Monthly figures: compute total revenue as buyers x orders per buyer x average order value in B4.", data: [["buyers", "2000"], ["orders per buyer", "1.5"], ["average order value", "400"], ["revenue", ""]], answers: {"B4": {"solution": "=B1*B2*B3", "expect": "1200000"}} },
  interview: [
    { q: "How do you choose a KPI for a new feature?",
      weak: "Count how many people click it.",
      strong: "Start from the problem it solves and define success as the user getting that outcome, for example the share of users who complete the task, then add adoption as a driver and a guardrail for harm elsewhere. Set a baseline and target before launch.",
      points: ["outcome not clicks", "driver and guardrail", "baseline first"],
      followups: [["Clicks are up but the outcome is flat.", "People try it and it does not help; I look at where they drop in the flow."], ["How do you stop the team gaming it?", "Pair it with a measure that worsens if it is gamed, and review a sample of cases."], ["The outcome takes three months.", "Choose an earlier signal that has predicted it before, and confirm later."]] },
    { q: "What makes a bad KPI?",
      weak: "One that goes down.",
      strong: "One nobody can act on, one that rises whatever happens, one that is easy to inflate, or one without a fixed definition.",
      points: ["not actionable", "gameable or undefined"] },
  ],
  checked: {"source": "GOV.UK Service Manual: Measuring the success of your service", "url": "https://www.gov.uk/service-manual/measuring-success/measuring-the-success-of-your-service", "date": "24 December 2026"},
});
